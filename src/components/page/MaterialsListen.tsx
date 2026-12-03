"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useStepAside } from "@/components/layout/useStepAside";

type Labels = {
  /** "Listen to its story" */
  listen: string;
  /** "Play the story of the …" */
  play: string;
  pause: string;
  /** Name of the position slider. */
  seek: string;
  /** "{elapsed} of {total}", read out by the slider. */
  timeOf: string;
  /** "Playback speed {rate}": the speed button's name. */
  speed: string;
  /** Name of the voice menu's button and of the menu. */
  voice: string;
  /** The browser has voices, but none in the page's language. */
  noVoice: string;
  /** Neither a recording nor speech synthesis. */
  unavailable: string;
};

type Props = {
  /** A recorded narration in this language; without one the browser reads `parts` aloud. */
  src?: string;
  lang: "en" | "id";
  /** What is read, in page order: the title, the description, the story's paragraphs. Element `[data-read="i"]` is part i. */
  parts: string[];
  labels: Labels;
};

const RATES = [1, 1.25, 1.5, 2];
/** Reading speed at 1×, used to estimate the spoken length: about 155 words a minute. */
const CHARS_PER_SECOND = 14;
const RATE_KEY = "sajiwa:listen-rate";
const voiceKey = (lang: string) => `sajiwa:listen-voice-${lang}`;
/** Locales in order of preference; Android has used "in" for Indonesian. */
const LOCALES = { id: ["id-id", "in-id"], en: ["en-gb", "en-us"] } as const;
const NATURAL = /natural|neural|google|online|premium|enhanced/i;

const clock = (s: number) => {
  const t = Number.isFinite(s) ? Math.max(0, Math.round(s)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

const store = {
  get: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // storage blocked: the choice holds for this visit
    }
  },
};

/**
 * The installed voices for the page's language, most natural first: names
 * that mark a natural or cloud voice ("Google", "Microsoft … Online
 * (Natural)", "Premium") above plain and eSpeak ones, then the preferred
 * locale (id-ID; en-GB before en-US).
 */
function voicesFor(lang: Props["lang"]) {
  const code = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  const score = (v: SpeechSynthesisVoice) => {
    const locale = (LOCALES[lang] as readonly string[]).indexOf(code(v));
    return (NATURAL.test(v.name) ? 0 : 10) + (/espeak/i.test(v.name) ? 5 : 0) + (locale < 0 ? 2 : locale);
  };
  const ownLanguage = lang === "id" ? ["id", "in"] : ["en"];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => ownLanguage.includes(code(v).split("-")[0]))
    .sort((a, b) => score(a) - score(b));
}

/** Sentences, so no single utterance runs long (Chrome cuts some voices off after ~15 s), each tagged with its part. */
function chunk(parts: string[]) {
  return parts.flatMap((text, part) => (text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]).map((s) => ({ part, text: s.trim() })).filter((c) => c.text));
}

const noop = () => () => {};

function VoiceIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden>
      <path d="M2 6.5v3M5 4v8M8 2v12M11 4.5v7M14 6.5v3" />
    </svg>
  );
}

/**
 * "Listen to its story" (deck slides 25–26), floating at the bottom centre of
 * the product page in frosted dark glass: play / pause, a position slider
 * (native range input, keyboard and screen readers), elapsed / total time, a
 * speed button (1× → 1.25× → 1.5× → 2×) and, when the browser reads, a voice
 * menu. Speed and voice are remembered in this browser.
 *
 * With a recording (`src`) it plays the file. Without one the browser reads
 * the article aloud (Web Speech API), sentence by sentence so no utterance is
 * long enough for Chrome to drop, in the most natural installed voice of the
 * page's language; the paragraph being read is marked on the page and the
 * slider steps through the sentences. Pausing stops at the current sentence
 * and resuming starts it again, which behaves the same in every browser
 * (speechSynthesis.pause() does not on Android); a new speed or voice
 * restarts the current sentence with it. Reading stops when the page is left.
 * Times are estimated from the text's length and the speed. When the browser
 * has no voice in the page's language, or cannot read aloud at all, the
 * control stays, disabled, saying so, rather than reading in another
 * language.
 *
 * Below 1024px it spans the bottom edge beside the compact Book a Visit
 * button; it steps aside with the other floating buttons while the page's
 * own actions pass under it.
 */
export function MaterialsListen({ src, lang, parts, labels }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const voiceButton = useRef<HTMLButtonElement>(null);
  const voiceList = useRef<HTMLUListElement>(null);
  const canSpeak = useSyncExternalStore(noop, () => "speechSynthesis" in window, () => true);
  // on phones the bar spans the bottom edge, so it also makes way for the footer's last line (the copyright)
  const aside = useStepAside({ everywhere: true, blocks: "[data-book-avoid], [data-listen-avoid]" });
  const [playing, setPlaying] = useState(false);
  // the remembered speed (read after hydration, the server renders 1×), until one is picked here
  const storedRate = useSyncExternalStore(noop, () => Number(store.get(RATE_KEY)), () => 1);
  const [picked, setRate] = useState<number | null>(null);
  const rate = picked ?? (RATES.includes(storedRate) ? storedRate : 1);

  // recording
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // speech
  const chunks = useMemo(() => chunk(parts), [parts]);
  const [at, setAt] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  const [voiceURI, setVoiceURI] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const run = useRef(0);
  const sizes = chunks.map((c) => c.text.length);
  const total = sizes.reduce((a, b) => a + b, 0);
  const before = sizes.slice(0, at).reduce((a, b) => a + b, 0);
  const voice = voices?.find((v) => v.voiceURI === voiceURI) ?? voices?.[0] ?? null;

  const mode = src ? "audio" : !canSpeak ? "none" : voices && !voices.length ? "novoice" : "speech";
  const off = mode === "none" || mode === "novoice";
  const elapsed = mode === "audio" ? time : before / (CHARS_PER_SECOND * rate);
  const length = mode === "audio" ? duration : total / (CHARS_PER_SECOND * rate);
  const progress = length ? Math.min(1, elapsed / length) : 0;

  // the metadata can arrive before hydration, when onDurationChange is not attached yet
  useEffect(() => {
    const a = audio.current;
    if (a && a.readyState >= 1) setDuration(a.duration);
  }, [src]);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate]);

  // Chrome lists its voices only after "voiceschanged"; if none ever arrive, the list counts as empty after 2 s
  useEffect(() => {
    if (src || !canSpeak) return;
    const synth = window.speechSynthesis;
    const load = (final = false) => {
      const list = voicesFor(lang);
      if (!list.length && !final && !synth.getVoices().length) return;
      setVoices(list);
      setVoiceURI((was) => was ?? store.get(voiceKey(lang)));
    };
    const onChange = () => load();
    load();
    synth.addEventListener("voiceschanged", onChange);
    const late = setTimeout(() => load(true), 2000);
    const stop = () => {
      run.current++;
      synth.cancel();
    };
    window.addEventListener("pagehide", stop);
    return () => {
      clearTimeout(late);
      synth.removeEventListener("voiceschanged", onChange);
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [src, canSpeak, lang]);

  // mark the paragraph being read
  useEffect(() => {
    if (mode !== "speech" || !playing) return;
    const el = document.querySelector(`[data-read="${chunks[at]?.part}"]`);
    el?.setAttribute("data-reading", "");
    return () => el?.removeAttribute("data-reading");
  }, [mode, playing, at, chunks]);

  // Next.js hides a page instead of unmounting it: leaving one mid-story stops the reading or the recording,
  // so coming Back shows the player at rest, not a pause button over silence
  useLayoutEffect(() => {
    const a = audio.current;
    const reading = run; // a counter, not a node: the cleanup must bump its latest value
    return () => {
      reading.current++;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      a?.pause();
      setPlaying(false);
      setMenu(false);
    };
  }, []);

  // the voice menu: arrow keys move between voices; Escape and any click outside close it
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        voiceButton.current?.focus();
        return;
      }
      const items = [...(voiceList.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
      if (to === undefined || !items.length) return;
      e.preventDefault();
      items[(to + items.length) % items.length].focus();
    };
    const onDown = (e: PointerEvent) => !(e.target as Element).closest?.(".voice-menu, .voice-toggle") && setMenu(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  const speakFrom = (i: number, use = { rate, voice }) => {
    const synth = window.speechSynthesis;
    const id = ++run.current;
    synth.cancel();
    const say = (k: number) => {
      if (id !== run.current) return;
      if (k >= chunks.length) {
        setPlaying(false);
        setAt(0);
        return;
      }
      setAt(k);
      const u = new SpeechSynthesisUtterance(chunks[k].text);
      u.lang = use.voice?.lang ?? (lang === "id" ? "id-ID" : "en-GB");
      if (use.voice) u.voice = use.voice;
      u.rate = use.rate;
      u.onend = () => say(k + 1);
      u.onerror = (e) => {
        // cancel() for a pause, a seek or a new speed ends the utterance with one of these; anything else stops the reading
        if (e.error !== "interrupted" && e.error !== "canceled" && id === run.current) setPlaying(false);
      };
      synth.speak(u);
    };
    setPlaying(true);
    say(i);
  };

  const toggle = () => {
    if (mode === "audio") {
      const a = audio.current!;
      if (a.paused) void a.play();
      else a.pause();
    } else if (playing) {
      run.current++;
      window.speechSynthesis.cancel();
      setPlaying(false);
    } else speakFrom(at);
  };

  const nextRate = () => {
    const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(r);
    store.set(RATE_KEY, String(r));
    if (mode === "speech" && playing) speakFrom(at, { rate: r, voice });
  };

  const chooseVoice = (v: SpeechSynthesisVoice) => {
    setVoiceURI(v.voiceURI);
    store.set(voiceKey(lang), v.voiceURI);
    setMenu(false);
    if (playing) speakFrom(at, { rate, voice: v });
  };

  // the slider moves in seconds through a recording and sentence by sentence through a reading
  const seek = (value: number) => {
    if (mode === "audio") {
      const a = audio.current!;
      a.currentTime = value;
      setTime(a.currentTime);
    } else if (playing) speakFrom(value);
    else setAt(value);
  };
  const slider = mode === "audio" ? { max: Math.round(duration) || 0, value: Math.round(time) } : { max: chunks.length - 1, value: at };
  const message = mode === "none" ? labels.unavailable : mode === "novoice" ? labels.noVoice : null;
  const rateText = `${rate}×`;

  return (
    <div
      role="group"
      aria-label={labels.listen}
      className={`listen-bar fixed z-700 flex items-center gap-3 rounded-full border border-cream/30 bg-charcoal/55 p-1.5 pr-3 text-cream shadow-[0_18px_40px_-18px_rgb(0_0_0/0.65)] backdrop-blur-xl backdrop-brightness-75 transition-[opacity,translate] duration-500 ease-(--ease-sajiwa) max-lg:right-[calc(max(1rem,env(safe-area-inset-right))+4rem)] max-lg:bottom-[max(1rem,env(safe-area-inset-bottom))] max-lg:left-[max(1rem,env(safe-area-inset-left))] max-sm:gap-2 lg:bottom-6 lg:left-1/2 lg:w-[32rem] lg:-translate-x-1/2 ${
        aside ? "pointer-events-none translate-y-[calc(100%+2rem)] opacity-0" : ""
      }`}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={off}
        aria-label={message ?? (playing ? labels.pause : labels.play)}
        className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-500 ${
          off ? "border border-cream/30 text-cream/55" : "cursor-pointer bg-cream text-ink hover:bg-terracotta hover:text-cream focus-visible:outline-cream"
        }`}
      >
        <svg viewBox="0 0 12 12" className="size-3.5" fill="currentColor" aria-hidden>
          {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M3.2 1.2l7.6 4.8-7.6 4.8z" />}
        </svg>
      </button>

      {message ? (
        <p className="small min-w-0 flex-1 pr-3 text-[0.75rem] leading-snug text-cream/85">{message}</p>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="kicker truncate text-[0.625rem] tracking-[0.18em] max-sm:hidden">{labels.listen}</p>
              <p className="small shrink-0 text-[0.75rem] text-cream/80 tabular-nums" aria-hidden>
                {clock(elapsed)} / {length ? clock(length) : "–:––"}
              </p>
            </div>
            <div className="relative mt-1.5 h-3.5 rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cream">
              <div aria-hidden className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-cream/30" />
              <div aria-hidden className="absolute top-1/2 left-0 h-0.5 -translate-y-1/2 rounded-full bg-cream transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
              <div
                aria-hidden
                className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream transition-[left] duration-300"
                style={{ left: `${progress * 100}%` }}
              />
              <input
                type="range"
                min={0}
                max={slider.max}
                step={1}
                value={slider.value}
                disabled={!slider.max}
                aria-label={labels.seek}
                aria-valuetext={labels.timeOf.replace("{elapsed}", clock(elapsed)).replace("{total}", clock(length))}
                onChange={(e) => seek(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={nextRate}
            aria-label={labels.speed.replace("{rate}", rateText)}
            className="relative h-8 min-w-12 shrink-0 cursor-pointer rounded-full border border-cream/30 px-2 before:absolute before:-inset-x-0.5 before:-inset-y-1.5 before:content-[''] text-[0.75rem] font-semibold tabular-nums transition-colors duration-300 hover:bg-cream hover:text-ink focus-visible:outline-cream"
          >
            {rateText}
          </button>

          {mode === "speech" && voices && voices.length > 0 && (
            <div className="relative shrink-0">
              <button
                ref={voiceButton}
                type="button"
                onClick={() => setMenu((m) => !m)}
                aria-label={labels.voice}
                aria-haspopup="menu"
                aria-expanded={menu}
                className="voice-toggle relative grid size-8 cursor-pointer before:absolute before:-inset-1.5 before:content-[''] place-items-center rounded-full border border-cream/30 transition-colors duration-300 hover:bg-cream hover:text-ink focus-visible:outline-cream aria-expanded:bg-cream aria-expanded:text-ink"
              >
                <VoiceIcon />
              </button>
              {menu && (
                <ul
                  ref={voiceList}
                  role="menu"
                  aria-label={labels.voice}
                  className="voice-menu absolute right-0 bottom-full mb-4 max-h-[50svh] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-[1.25rem] border border-cream/30 bg-charcoal/80 p-2 text-cream shadow-[0_18px_40px_-18px_rgb(0_0_0/0.65)] backdrop-blur-xl max-lg:-right-16"
                >
                  {voices.slice(0, 10).map((v) => {
                    const current = v.voiceURI === voice?.voiceURI;
                    return (
                      <li key={v.voiceURI} role="none">
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={current}
                          autoFocus={current}
                          onClick={() => chooseVoice(v)}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[0.8125rem] transition-colors hover:bg-cream/10 focus-visible:bg-cream/10 focus-visible:outline-none"
                        >
                          <svg viewBox="0 0 12 12" className={`size-3 shrink-0 text-terracotta-light ${current ? "" : "invisible"}`} fill="none" aria-hidden>
                            <path d="M1.5 6.5l3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="min-w-0 flex-1 truncate">{v.name}</span>
                          <span className="shrink-0 text-[0.6875rem] text-cream/60">{v.lang}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {src && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
      )}
    </div>
  );
}
