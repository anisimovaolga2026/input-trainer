import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ROWS, LESSONS, FINGER_NAMES, charMap, charForCode, shiftCodeFor, generateText, calcWpm, calcAccuracy,
  type LayoutId, type Lesson,
} from "@/lib/keyboard";

type Best = Record<string, { wpm: number; acc: number }>;
const STORE = "slipo-best";

export function Trainer() {
  const [layout, setLayout] = useState<LayoutId>("uk");
  const [lessonIdx, setLessonIdx] = useState(0);
  const lesson = LESSONS[layout][lessonIdx] as Lesson;
  const [text, setText] = useState(() => generateText(lesson, 120, () => 0.37));
  const [pos, setPos] = useState(0);
  const [errors, setErrors] = useState(0);
  const [errAt, setErrAt] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState(false);
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [done, setDone] = useState<{ wpm: number; acc: number } | null>(null);
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  const [caps, setCaps] = useState(false);
  const [best, setBest] = useState<Best>({});
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setBest(JSON.parse(localStorage.getItem(STORE) ?? "{}") as Best); } catch { /* ignore */ }
  }, []);

  const reset = useCallback((l: Lesson) => {
    setText(generateText(l));
    setPos(0); setErrors(0); setErrAt(new Set()); setStart(null); setDone(null);
    boxRef.current?.focus();
  }, []);

  useEffect(() => { reset(lesson); }, [lesson, reset]);

  useEffect(() => {
    if (!start || done) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [start, done]);

  const map = useMemo(() => charMap(layout), [layout]);
  const expected = text[pos] ?? "";
  const target = map.get(expected);
  const targetCodes = new Set<string>();
  if (expected === " ") targetCodes.add("Space");
  else if (target) {
    targetCodes.add(target.key.code);
    const b = target.key.base?.[layout] ?? "";
    const isLetter = b.toLowerCase() !== b.toUpperCase();
    if (target.shift !== (isLetter && caps)) targetCodes.add(shiftCodeFor(target.key));
  }
  const hintFinger = expected === " " ? "th" : target?.key.finger;

  const onKeyDown = (e: React.KeyboardEvent) => {
    setPressed((p) => new Set(p).add(e.code));
    setCaps(e.getModifierState("CapsLock"));
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Tab" || e.code === "Space" || e.code === "Quote" || e.code === "Slash" || e.code === "Backspace") e.preventDefault();
    if (done) { if (e.code === "Enter" || e.code === "Space") reset(lesson); return; }
    const ch = charForCode(layout, e.code, e.shiftKey, e.getModifierState("CapsLock"));
    if (ch === null) return;
    e.preventDefault();
    const t0 = start ?? Date.now();
    if (!start) { setStart(t0); setNow(t0); }
    if (ch === expected) {
      const next = pos + 1;
      setPos(next);
      if (next >= text.length) {
        const ms = Date.now() - t0;
        const res = { wpm: calcWpm(text.length, ms), acc: calcAccuracy(text.length, errors) };
        setDone(res);
        const prev = best[lesson.id];
        if (!prev || res.wpm > prev.wpm) {
          const nb = { ...best, [lesson.id]: res };
          setBest(nb);
          localStorage.setItem(STORE, JSON.stringify(nb));
        }
      }
    } else {
      setErrors((x) => x + 1);
      setErrAt((s) => new Set(s).add(pos));
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 150);
    }
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    setPressed((p) => { const n = new Set(p); n.delete(e.code); return n; });
    setCaps(e.getModifierState("CapsLock"));
  };

  const elapsed = start ? (done ? 0 : now - start) : 0;
  const liveWpm = start && !done ? calcWpm(pos, elapsed) : done?.wpm ?? 0;
  const liveAcc = done?.acc ?? calcAccuracy(Math.max(pos, 1), errors);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Сліпо<span className="text-primary">друк</span>
          </h1>
          <p className="mt-1 text-muted-foreground">Тренажер десятипальцевого друку · QWERTY та ЙЦУКЕН</p>
        </div>
        <div className="inline-flex rounded-full border border-border bg-card p-1" role="tablist" aria-label="Розкладка">
          {(["uk", "en"] as const).map((id) => (
            <button key={id} role="tab" aria-selected={layout === id}
              onClick={() => { setLayout(id); setLessonIdx(0); }}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${layout === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {id === "uk" ? "Українська ЙЦУКЕН" : "English QWERTY"}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-border bg-card p-3">
          <h2 className="px-2 pb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Уроки</h2>
          <ol className="flex flex-col gap-1">
            {LESSONS[layout].map((l, i) => {
              const b = best[l.id];
              return (
                <li key={l.id}>
                  <button onClick={() => setLessonIdx(i)}
                    className={`grid w-full grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${i === lessonIdx ? "bg-secondary text-secondary-foreground" : "hover:bg-muted"}`}>
                    <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                    <span className="truncate">{l.title}</span>
                    {b && <span className="font-mono text-xs text-primary">{b.wpm}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        <section className="min-w-0">
          <div className="mb-4 grid grid-cols-3 gap-3">
            <Stat label="Швидкість" value={`${liveWpm}`} unit="сл/хв" />
            <Stat label="Точність" value={`${liveAcc}`} unit="%" />
            <Stat label="Помилки" value={`${errors}`} unit="" />
          </div>

          <div ref={boxRef} tabIndex={0} onKeyDown={onKeyDown} onKeyUp={onKeyUp}
            onBlur={() => setPressed(new Set())}
            data-testid="typing-area"
            aria-label="Поле для набору тексту"
            className={`group relative cursor-text rounded-2xl border-2 bg-card p-6 font-mono text-2xl leading-relaxed outline-hidden transition-colors focus:border-primary ${wrongFlash ? "border-destructive" : "border-border"}`}>
            {done ? (
              <div className="py-6 text-center font-sans">
                <p className="font-display text-3xl font-bold">Готово!</p>
                <p className="mt-2 text-lg text-muted-foreground">{done.wpm} слів/хв · точність {done.acc}%</p>
                <button onClick={() => reset(lesson)} className="mt-5 rounded-full bg-primary px-6 py-2.5 text-base font-semibold text-primary-foreground hover:opacity-90">
                  Ще раз (Enter)
                </button>
              </div>
            ) : (
              <p className="break-words">
                {[...text].map((c, i) => (
                  <span key={i}
                    className={
                      i < pos ? (errAt.has(i) ? "text-destructive" : "text-success")
                      : i === pos ? "rounded bg-primary/20 text-foreground underline decoration-primary decoration-4 underline-offset-8"
                      : "text-muted-foreground"
                    }>
                    {c === " " && i === pos ? "␣" : c}
                  </span>
                ))}
              </p>
            )}
            <div className="pointer-events-none absolute inset-0 hidden items-center justify-center rounded-2xl bg-card/85 font-sans text-base text-muted-foreground group-[:not(:focus)]:flex">
              Натисніть тут, щоб почати друкувати
            </div>
          </div>

          <p className="mt-3 h-5 text-sm text-muted-foreground">
            {!done && hintFinger && <>Наступна клавіша — <b className="text-foreground">{expected === " " ? "пробіл" : expected}</b>, {FINGER_NAMES[hintFinger]}</>}
          </p>

          <Keyboard layout={layout} pressed={pressed} targets={targetCodes} caps={caps} />
          <Legend />
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-4 py-3">
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-display text-3xl font-bold">{value}<span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span></div>
    </div>
  );
}

function Keyboard({ layout, pressed, targets, caps }: { layout: LayoutId; pressed: Set<string>; targets: Set<string>; caps: boolean }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-secondary p-3">
      <div className="flex min-w-[720px] flex-col gap-1.5">
        {ROWS.map((row, r) => (
          <div key={r} className="flex gap-1.5">
            {row.map((key) => {
              const isTarget = targets.has(key.code);
              const isPressed = pressed.has(key.code);
              const homing = key.code === "KeyF" || key.code === "KeyJ";
              return (
                <div key={key.code} style={{ flex: key.width ?? 1 }}
                  className={`relative flex h-12 flex-col justify-between rounded-lg border-b-4 px-2 py-1 text-sm font-medium transition-all finger-${key.finger}
                    ${isTarget ? "ring-3 ring-primary scale-105 z-10" : ""} ${isPressed ? "translate-y-0.5 border-b-0 brightness-90" : ""}
                    ${key.code === "CapsLock" && caps ? "ring-2 ring-accent-foreground" : ""}`}>
                  {key.base && key.shift ? (
                    <>
                      <span className="text-[10px] leading-none opacity-60">{key.shift[layout] !== key.base[layout].toUpperCase() ? key.shift[layout] : ""}</span>
                      <span className="text-base leading-none">{key.base[layout].toUpperCase()}</span>
                    </>
                  ) : (
                    <span className="m-auto text-xs opacity-80">{key.label}</span>
                  )}
                  {homing && <span className="absolute bottom-1 left-1/2 h-0.5 w-3 -translate-x-1/2 rounded bg-foreground/50" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend() {
  const items: [string, string][] = [["lp", "мізинці"], ["lr", "безіменні"], ["lm", "середні"], ["li", "вказівні (ліва)"], ["ri", "вказівні (права)"], ["th", "великі"]];
  return (
    <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
      {items.map(([f, n]) => (
        <span key={f} className="inline-flex items-center gap-1.5"><span className={`h-3 w-3 rounded finger-${f}`} />{n}</span>
      ))}
      <span>· Розкладку системи перемикати не потрібно — тренажер сам розпізнає клавіші.</span>
    </div>
  );
}
