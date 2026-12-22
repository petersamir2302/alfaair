'use client';

import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useLanguage } from './LanguageProvider';

/** Reads the specs aloud with the voice already on the visitor's device: free, and nothing is downloaded. */
export function ListenButton({ text }: { text: string }) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<'idle' | 'speaking' | 'failed'>('idle');
  const run = useRef(0);

  // Show the button only where there is a voice for this language.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const check = () => setReady(synth.getVoices().some((v) => v.lang.toLowerCase().startsWith(language)));
    check();
    synth.addEventListener?.('voiceschanged', check);
    return () => {
      synth.removeEventListener?.('voiceschanged', check);
      run.current += 1;
      synth.cancel();
    };
  }, [language]);

  const stop = () => {
    run.current += 1;
    window.speechSynthesis.cancel();
    setState('idle');
  };

  const speak = () => {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(language));
    const voice = voices.find((v) => /^(ar|en)[-_](eg|us|gb)/i.test(v.lang)) ?? voices[0];
    const id = ++run.current;
    synth.cancel();
    // One sentence at a time: some phones stop in the middle of a long text.
    const sentences = text.split(/(?<=\.)\s+/);
    const next = (i: number) => {
      if (run.current !== id) return;
      if (i >= sentences.length) return setState('idle');
      const u = new SpeechSynthesisUtterance(sentences[i]);
      u.lang = voice?.lang ?? (ar ? 'ar-EG' : 'en-US');
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = () => next(i + 1);
      u.onerror = () => { if (run.current === id) setState('failed'); };
      synth.speak(u);
    };
    setState('speaking');
    next(0);
  };

  if (!ready) return null;
  const speaking = state === 'speaking';
  return (
    <div>
      <button
        type="button"
        onClick={speaking ? stop : speak}
        aria-pressed={speaking}
        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${speaking ? 'border-red-200 bg-red-50 text-red-700' : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'}`}
      >
        {speaking ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-5 w-5" />}
        {speaking ? (ar ? 'وقّف الصوت' : 'Stop') : ar ? 'اسمع المواصفات' : 'Listen to the specs'}
      </button>
      {state === 'failed' && <p className="mt-1.5 text-sm text-slate-600">{ar ? 'الصوت ماشتغلش على جهازك. جرّب تاني.' : 'The voice did not start on your device. Please try again.'}</p>}
    </div>
  );
}
