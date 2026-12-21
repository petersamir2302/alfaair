'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { pushToDataLayer } from '@/lib/analytics';
import { whatsappLink } from '@/lib/site';

type Msg = { role: 'user' | 'assistant'; content: string };

const STORE_KEY = 'alfa-assistant-chat';
const PREVIEW_KEY = 'alfa-assistant';
const MAX_CHARS = 600;

const GREETING: Msg = {
  role: 'assistant',
  content: 'أهلًا بيك في ألفا إير 👋\nأنا المساعد الذكي بتاع الموقع. قولّي مساحة الأوضة أو اللي محتاجه، وأرشحلك التكييف المناسب بسعره.',
};

const SUGGESTIONS = ['أختار تكييف كام حصان؟', 'أسعار تكييفات كاريير', 'عايز تكييف بارد ساخن انفرتر', 'محتاج صيانة لتكييفي'];

const WA_MARK = /<<\s*WA\s*:\s*([^>]*)>>/;

// Splits the model's reply into the visible text and the WhatsApp summary (if any).
// While streaming, a half-written marker at the end is hidden too.
function splitReply(text: string): { visible: string; summary: string | null } {
  const m = text.match(WA_MARK);
  let visible = text.replace(new RegExp(WA_MARK.source, 'g'), '');
  const partial = visible.lastIndexOf('<<');
  if (partial !== -1) visible = visible.slice(0, partial);
  return { visible: visible.trim(), summary: m ? m[1].trim() : null };
}

function safeHref(href: string): string | null {
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (/^https:\/\/(www\.)?alfaair\.net(\/|$)/.test(href)) return href.replace(/^https:\/\/(www\.)?alfaair\.net/, '') || '/';
  return null;
}

// Minimal, safe formatting: [links](/path), **bold**, "- " bullets. No HTML is ever injected.
function renderInline(line: string, key: string, onLink: () => void): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    if (m[1]) {
      const href = safeHref(m[2]);
      out.push(
        href ? (
          <Link key={`${key}-${i++}`} href={href} onClick={onLink} className="font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900">
            {m[1]}
          </Link>
        ) : (
          m[1]
        )
      );
    } else if (m[3]) {
      out.push(<strong key={`${key}-${i++}`}>{m[3]}</strong>);
    }
    last = re.lastIndex;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

function MessageText({ text, onLink }: { text: string; onLink: () => void }) {
  return (
    <>
      {text.split('\n').map((line, idx) => {
        const bullet = /^\s*[-•*]\s+/.test(line);
        const content = renderInline(line.replace(/^\s*[-•*]\s+/, ''), `l${idx}`, onLink);
        if (!line.trim()) return <div key={idx} className="h-2" />;
        return bullet ? (
          <div key={idx} className="flex gap-1.5">
            <span className="text-sky-500">•</span>
            <span>{content}</span>
          </div>
        ) : (
          <div key={idx}>{content}</div>
        );
      })}
    </>
  );
}

export function SiteAssistant({ live }: { live: boolean }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(live);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Preview on the live site before it is public: open any page once with ?assistant=1 (?assistant=0 turns it off).
  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get('assistant');
    if (flag === '1') localStorage.setItem(PREVIEW_KEY, '1');
    if (flag === '0') localStorage.removeItem(PREVIEW_KEY);
    setVisible(live || localStorage.getItem(PREVIEW_KEY) === '1');
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Msg[];
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      }
    } catch {
      /* ignore */
    }
  }, [live]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      /* ignore */
    }
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  if (!visible || pathname?.startsWith('/admin')) return null;

  const isProductPage = pathname?.startsWith('/products/');
  const closeOnMobile = () => {
    if (window.innerWidth < 768) setOpen(false);
  };

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || busy) return;
    const history: Msg[] = [...messages, { role: 'user', content: question }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);
    pushToDataLayer({ event: 'assistant_message' });
    let reply = '';
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-12) }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        const current = reply;
        setMessages((prev) => [...prev.slice(0, -1), { role: 'assistant', content: current }]);
      }
    } catch {
      reply = 'معلش، النت فصل أو حصلت مشكلة. جرّب تاني، أو كلّم فريقنا على الواتساب.\n<<WA: كنت بسأل المساعد على الموقع ومحتاج مساعدة>>';
    }
    if (!reply.trim()) reply = 'معلش، مفيش رد وصلني. جرّب تاني.';
    setMessages((prev) => [...prev.slice(0, -1), { role: 'assistant', content: reply }]);
    setBusy(false);
  }

  const launcherBottom = isProductPage ? 'bottom-24 md:bottom-8' : 'bottom-6 md:bottom-8';
  const showSuggestions = messages.length === 1 && !busy;

  return (
    <>
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            pushToDataLayer({ event: 'assistant_open' });
          }}
          className={`fixed ${launcherBottom} left-4 z-50 flex items-center gap-2 rounded-full bg-gradient-to-l from-sky-600 to-cyan-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-sky-900/20 transition hover:scale-105 md:left-6 md:px-5 md:py-3.5`}
          aria-label="افتح مساعد ألفا إير"
        >
          <Sparkles className="h-5 w-5" />
          <span>اسأل المساعد</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-x-2 bottom-2 top-16 z-[60] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:inset-x-auto md:left-6 md:top-auto md:bottom-6 md:h-[600px] md:max-h-[calc(100vh-3rem)] md:w-[390px]"
          role="dialog"
          aria-label="مساعد ألفا إير"
        >
          <div className="flex items-center gap-3 bg-gradient-to-l from-sky-700 to-cyan-600 px-4 py-3 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-extrabold leading-tight">مساعد ألفا إير</div>
              <div className="text-xs text-white/80">بيرد فورًا • كاريير وميديا</div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/15" aria-label="اقفل المساعد">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-3 py-4 text-[15px] leading-relaxed">
            {messages.map((m, idx) => {
              if (m.role === 'user') {
                return (
                  <div key={idx} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-sky-600 px-3.5 py-2 text-white">{m.content}</div>
                  </div>
                );
              }
              const { visible: text, summary } = splitReply(m.content);
              const typing = busy && idx === messages.length - 1 && !text;
              return (
                <div key={idx} className="flex flex-col items-start gap-2">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm border border-slate-200 bg-white px-3.5 py-2 text-slate-800 shadow-sm">
                    {typing ? (
                      <span className="inline-flex gap-1 py-1" aria-label="بيكتب">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                      </span>
                    ) : (
                      <MessageText text={text} onLink={closeOnMobile} />
                    )}
                  </div>
                  {summary && !(busy && idx === messages.length - 1) && (
                    <a
                      href={whatsappLink(`أهلًا، جاي من المساعد على موقعكم: ${summary}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => pushToDataLayer({ event: 'assistant_whatsapp' })}
                      className="inline-flex items-center gap-2 rounded-full bg-green-500 px-4 py-2 text-sm font-bold text-white shadow hover:bg-green-600"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      كمّل على واتساب
                    </a>
                  )}
                </div>
              );
            })}

            {showSuggestions && (
              <div className="flex flex-wrap justify-start gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="border-t border-slate-200 bg-white p-2"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                placeholder="اكتب سؤالك هنا…"
                className="max-h-28 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-[15px] focus:border-sky-500 focus:outline-none"
                aria-label="اكتب سؤالك"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white disabled:bg-slate-300"
                aria-label="ابعت"
              >
                <Send className="h-5 w-5 -scale-x-100" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
              <span>مساعد بالذكاء الاصطناعي وممكن يغلط. السعر النهائي بيتأكد على الواتساب.</span>
              <a
                href={whatsappLink('أهلًا، جاي من المساعد على موقعكم وعايز أسأل')}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 font-bold text-green-600 hover:underline"
              >
                واتساب
              </a>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
