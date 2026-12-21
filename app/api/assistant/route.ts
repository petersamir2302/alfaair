import Anthropic from '@anthropic-ai/sdk';
import { getBrands, getProducts } from '@/lib/data';
import { ASSISTANT_MODEL, LIMITS, assistantCatalog, assistantEnabled, assistantRules } from '@/lib/assistant';

// The website chat assistant. Streams the reply as plain text.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const FAILURE_TEXT =
  'معلش، حصلت مشكلة عندي دلوقتي. كلّم فريقنا على الواتساب وهيردوا عليك على طول.\n<<WA: كنت بسأل المساعد على الموقع ومحتاج مساعدة>>';
const BUSY_TEXT =
  'في ضغط كبير على المساعد دلوقتي. جرّب كمان شوية، أو كلّم فريقنا على الواتساب.\n<<WA: كنت بسأل المساعد على الموقع ومحتاج مساعدة>>';

// ---- Limits (per server instance; a best effort against abuse) ----
const ipHits = new Map<string, number[]>();
let minuteWindow = { start: 0, count: 0 };

function allowed(ip: string): boolean {
  const now = Date.now();
  if (now - minuteWindow.start > 60_000) minuteWindow = { start: now, count: 0 };
  if (minuteWindow.count >= LIMITS.perInstancePerMin) return false;
  const recent = (ipHits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= LIMITS.perIpPer10Min) return false;
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 5000) ipHits.clear();
  minuteWindow.count++;
  return true;
}

// ---- Catalog text, refreshed every 10 minutes (kept identical in between so it stays cached) ----
let catalogCache: { text: string; at: number } | null = null;

async function catalogText(): Promise<string> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60_000) return catalogCache.text;
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  catalogCache = { text: assistantCatalog(products, brands), at: Date.now() };
  return catalogCache.text;
}

function cleanMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw)) return null;
  const msgs: ChatMessage[] = [];
  for (const m of raw.slice(-LIMITS.maxHistory)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, m.role === 'user' ? LIMITS.maxMessageChars : 3000);
    if (content) msgs.push({ role: m.role, content });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null;
  return msgs;
}

function textStream(run: (write: (s: string) => void) => Promise<void>): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      await run((s) => controller.enqueue(encoder.encode(s)));
      controller.close();
    },
  });
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  });
}

// Only for testing the chat window on a computer without a key (ASSISTANT_MOCK=1).
function mockReply(question: string): Response {
  const reply = `ده رد تجريبي من غير ما نكلّم Claude. سألت: «${question.slice(0, 80)}».\nلأوضة حوالي 16 متر ينفعك [تكييف 1.5 حصان](/ac/1-5-hp)، وتقدر تشوف [كل التكييفات](/products).\n<<WA: عايز أعرف سعر تكييف 1.5 حصان والتركيب>>`;
  return textStream(async (write) => {
    for (const word of reply.split(/(?<= )/)) {
      write(word);
      await new Promise((r) => setTimeout(r, 25));
    }
  });
}

const FALLBACK_MODELS = /^claude-(opus-5(-5)?|sonnet-5-5|fable-5-[12])$/;

export async function POST(request: Request) {
  if (!assistantEnabled()) return Response.json({ error: 'disabled' }, { status: 404 });

  // Calls from other websites are refused (a browser always sends Origin on this request).
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return Response.json({ error: 'forbidden' }, { status: 403 });

  let body: { messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'bad request' }, { status: 400 });
  }
  const messages = cleanMessages(body.messages);
  if (!messages) return Response.json({ error: 'bad request' }, { status: 400 });

  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
  if (!allowed(ip)) return textStream(async (write) => write(BUSY_TEXT));

  if (!process.env.ANTHROPIC_API_KEY) return mockReply(messages[messages.length - 1].content);

  const catalog = await catalogText();
  const client = new Anthropic();

  return textStream(async (write) => {
    let wrote = false;
    try {
      const stream = client.beta.messages.stream({
        model: ASSISTANT_MODEL,
        max_tokens: LIMITS.maxReplyTokens,
        output_config: { effort: 'low' },
        // If the model declines for a safety reason, the API retries on its default fallback model.
        ...(FALLBACK_MODELS.test(ASSISTANT_MODEL)
          ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
          : {}),
        system: [
          { type: 'text', text: assistantRules() },
          { type: 'text', text: catalog, cache_control: { type: 'ephemeral' } },
        ],
        messages,
      });
      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          write(event.delta.text);
          wrote = true;
        }
      }
      const final = await stream.finalMessage();
      const u = final.usage;
      console.log(
        `assistant: model=${final.model} stop=${final.stop_reason} in=${u.input_tokens} cache_read=${u.cache_read_input_tokens ?? 0} cache_write=${u.cache_creation_input_tokens ?? 0} out=${u.output_tokens}`
      );
      if (final.stop_reason === 'refusal') {
        write((wrote ? '\n\n' : '') + 'معلش، مقدرش أساعد في ده. لو عندك سؤال عن التكييفات أنا موجود.');
      } else if (final.stop_reason === 'max_tokens') {
        write('…');
      }
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) {
        console.error('assistant: rate limited');
        write((wrote ? '\n\n' : '') + BUSY_TEXT);
      } else if (err instanceof Anthropic.AuthenticationError) {
        console.error('assistant: the API key is wrong or was revoked');
        write((wrote ? '\n\n' : '') + FAILURE_TEXT);
      } else if (err instanceof Anthropic.APIError) {
        console.error(`assistant: API error ${err.status}: ${err.message}`);
        write((wrote ? '\n\n' : '') + FAILURE_TEXT);
      } else {
        console.error('assistant: failed', err);
        write((wrote ? '\n\n' : '') + FAILURE_TEXT);
      }
    }
  });
}
