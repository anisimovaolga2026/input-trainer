export type LayoutId = "en" | "uk";
export type Finger = "lp" | "lr" | "lm" | "li" | "ri" | "rm" | "rr" | "rp" | "th";

export interface KeyDef {
  code: string;
  label?: string; // for special keys
  base?: Record<LayoutId, string>;
  shift?: Record<LayoutId, string>;
  width?: number;
  finger: Finger;
}

const k = (code: string, en: string, enS: string, uk: string, ukS: string, finger: Finger): KeyDef => ({
  code,
  base: { en, uk },
  shift: { en: enS, uk: ukS },
  finger,
});

export const ROWS: KeyDef[][] = [
  [
    k("Backquote", "`", "~", "'", "₴", "lp"),
    k("Digit1", "1", "!", "1", "!", "lp"),
    k("Digit2", "2", "@", "2", '"', "lr"),
    k("Digit3", "3", "#", "3", "№", "lm"),
    k("Digit4", "4", "$", "4", ";", "li"),
    k("Digit5", "5", "%", "5", "%", "li"),
    k("Digit6", "6", "^", "6", ":", "ri"),
    k("Digit7", "7", "&", "7", "?", "ri"),
    k("Digit8", "8", "*", "8", "*", "rm"),
    k("Digit9", "9", "(", "9", "(", "rr"),
    k("Digit0", "0", ")", "0", ")", "rp"),
    k("Minus", "-", "_", "-", "_", "rp"),
    k("Equal", "=", "+", "=", "+", "rp"),
    { code: "Backspace", label: "Backspace", width: 2, finger: "rp" },
  ],
  [
    { code: "Tab", label: "Tab", width: 1.5, finger: "lp" },
    k("KeyQ", "q", "Q", "й", "Й", "lp"),
    k("KeyW", "w", "W", "ц", "Ц", "lr"),
    k("KeyE", "e", "E", "у", "У", "lm"),
    k("KeyR", "r", "R", "к", "К", "li"),
    k("KeyT", "t", "T", "е", "Е", "li"),
    k("KeyY", "y", "Y", "н", "Н", "ri"),
    k("KeyU", "u", "U", "г", "Г", "ri"),
    k("KeyI", "i", "I", "ш", "Ш", "rm"),
    k("KeyO", "o", "O", "щ", "Щ", "rr"),
    k("KeyP", "p", "P", "з", "З", "rp"),
    k("BracketLeft", "[", "{", "х", "Х", "rp"),
    k("BracketRight", "]", "}", "ї", "Ї", "rp"),
    { ...k("Backslash", "\\", "|", "ґ", "Ґ", "rp"), width: 1.5 },
  ],
  [
    { code: "CapsLock", label: "Caps", width: 1.8, finger: "lp" },
    k("KeyA", "a", "A", "ф", "Ф", "lp"),
    k("KeyS", "s", "S", "і", "І", "lr"),
    k("KeyD", "d", "D", "в", "В", "lm"),
    k("KeyF", "f", "F", "а", "А", "li"),
    k("KeyG", "g", "G", "п", "П", "li"),
    k("KeyH", "h", "H", "р", "Р", "ri"),
    k("KeyJ", "j", "J", "о", "О", "ri"),
    k("KeyK", "k", "K", "л", "Л", "rm"),
    k("KeyL", "l", "L", "д", "Д", "rr"),
    k("Semicolon", ";", ":", "ж", "Ж", "rp"),
    k("Quote", "'", '"', "є", "Є", "rp"),
    { code: "Enter", label: "Enter", width: 2.2, finger: "rp" },
  ],
  [
    { code: "ShiftLeft", label: "Shift", width: 2.4, finger: "lp" },
    k("KeyZ", "z", "Z", "я", "Я", "lp"),
    k("KeyX", "x", "X", "ч", "Ч", "lr"),
    k("KeyC", "c", "C", "с", "С", "lm"),
    k("KeyV", "v", "V", "м", "М", "li"),
    k("KeyB", "b", "B", "и", "И", "li"),
    k("KeyN", "n", "N", "т", "Т", "ri"),
    k("KeyM", "m", "M", "ь", "Ь", "ri"),
    k("Comma", ",", "<", "б", "Б", "rm"),
    k("Period", ".", ">", "ю", "Ю", "rr"),
    k("Slash", "/", "?", ".", ",", "rp"),
    { code: "ShiftRight", label: "Shift", width: 2.6, finger: "rp" },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", width: 1.5, finger: "lp" },
    { code: "MetaLeft", label: "Win", width: 1.25, finger: "lp" },
    { code: "AltLeft", label: "Alt", width: 1.25, finger: "th" },
    { code: "Space", label: "", width: 6.5, finger: "th" },
    { code: "AltRight", label: "Alt", width: 1.25, finger: "th" },
    { code: "MetaRight", label: "Win", width: 1.25, finger: "rp" },
    { code: "ControlRight", label: "Ctrl", width: 1.5, finger: "rp" },
  ],
];

const LEFT_FINGERS: Finger[] = ["lp", "lr", "lm", "li"];

/** Map from typed character to the key and whether Shift is needed. */
export function charMap(layout: LayoutId) {
  const map = new Map<string, { key: KeyDef; shift: boolean }>();
  for (const row of ROWS)
    for (const key of row) {
      if (key.base) map.set(key.base[layout], { key, shift: false });
      if (key.shift && !map.has(key.shift[layout])) map.set(key.shift[layout], { key, shift: true });
    }
  return map;
}

/** Character a physical key produces in the chosen layout (independent of the OS layout). */
export function charForCode(layout: LayoutId, code: string, shift: boolean, caps: boolean): string | null {
  if (code === "Space") return " ";
  for (const row of ROWS)
    for (const key of row)
      if (key.code === code && key.base && key.shift) {
        const b = key.base[layout];
        const isLetter = b.toLowerCase() !== b.toUpperCase();
        const useShift = isLetter ? shift !== caps : shift;
        return useShift ? key.shift[layout] : b;
      }
  return null;
}

/** Shift key to press with the opposite hand. */
export function shiftCodeFor(key: KeyDef) {
  return LEFT_FINGERS.includes(key.finger) ? "ShiftRight" : "ShiftLeft";
}

export const FINGER_NAMES: Record<Finger, string> = {
  lp: "лівий мізинець",
  lr: "лівий безіменний",
  lm: "лівий середній",
  li: "лівий вказівний",
  ri: "правий вказівний",
  rm: "правий середній",
  rr: "правий безіменний",
  rp: "правий мізинець",
  th: "великий палець",
};

export interface Lesson {
  id: string;
  title: string;
  keys: string; // characters introduced
  words?: string[];
}

export const LESSONS: Record<LayoutId, Lesson[]> = {
  en: [
    { id: "en1", title: "Основний ряд: f j", keys: "fj" },
    { id: "en2", title: "Основний ряд: d k", keys: "fjdk" },
    { id: "en3", title: "Основний ряд: s l", keys: "fjdksl" },
    { id: "en4", title: "Основний ряд: a ;", keys: "asdfjkl;" },
    { id: "en5", title: "Центр: g h", keys: "asdfghjkl", words: ["had", "glass", "flash", "half", "shall", "dash", "jag", "gall", "lad", "sag"] },
    { id: "en6", title: "Верхній ряд: e i r u", keys: "asdfghjkleiru", words: ["fire", "rule", "slide", "rider", "fluid", "guide", "hire", "sure", "glue", "rail"] },
    { id: "en7", title: "Верхній ряд: t y w o q p", keys: "qwertyuiopasdfghjkl", words: ["water", "type", "quiet", "power", "story", "would", "people", "write", "pretty", "quote"] },
    { id: "en8", title: "Нижній ряд", keys: "zxcvbnm,.", words: ["black", "move", "zone", "mix", "voice", "cabin", "next", "camp", "brave", "jazz"] },
    { id: "en9", title: "Великі літери (Shift)", keys: "", words: ["London", "Monday", "Alice", "Paris", "Google", "Kyiv", "John", "Friday", "Texas", "Mary"] },
    { id: "en10", title: "Цифри", keys: "1234567890", words: ["2024", "15", "300", "7 days", "42", "1990", "8 am", "10 km", "365", "60"] },
    { id: "en11", title: "Розділові знаки", keys: "", words: ["yes,", "no.", "why?", "wow!", "it's", "(note)", "a-b", "x=y", "\"hi\"", "end;"] },
    { id: "en12", title: "Вільний текст", keys: "", words: ["the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog", "practice", "makes", "perfect", "every", "day", "keep", "your", "eyes", "on", "screen"] },
  ],
  uk: [
    { id: "uk1", title: "Основний ряд: а о", keys: "ао" },
    { id: "uk2", title: "Основний ряд: в л", keys: "аовл" },
    { id: "uk3", title: "Основний ряд: і д", keys: "аовлід" },
    { id: "uk4", title: "Основний ряд: ф ж", keys: "фівадлож" },
    { id: "uk5", title: "Центр: п р", keys: "фівапролдж", words: ["пора", "дорога", "вода", "поле", "лава", "рад", "довід", "права", "папір", "добра"] },
    { id: "uk6", title: "Верхній ряд: к е н г", keys: "фівапролджкенг", words: ["небо", "гора", "рука", "кеди", "нога", "дерево", "книга", "пено", "легко", "гарно"] },
    { id: "uk7", title: "Верхній ряд: й ц у ш щ з х ї", keys: "йцукенгшщзхїфівапролджє", words: ["цукор", "шлях", "щастя", "зірка", "хліб", "їжак", "йога", "учень", "щука", "зошит"] },
    { id: "uk8", title: "Нижній ряд", keys: "ячсмитьбю", words: ["мама", "сила", "тиша", "чай", "бік", "юнак", "ясно", "сміх", "тато", "бачити"] },
    { id: "uk9", title: "Ґ та великі літери", keys: "", words: ["Київ", "Ґанок", "Львів", "Олена", "Дніпро", "Понеділок", "Україна", "Тарас", "Ґудзик", "Одеса"] },
    { id: "uk10", title: "Цифри", keys: "1234567890", words: ["2024", "15", "300", "7 днів", "42", "1991", "8 ранку", "10 км", "365", "60"] },
    { id: "uk11", title: "Розділові знаки", keys: "", words: ["так,", "ні.", "чому?", "ого!", "м'ята", "(увага)", "№5", "\"слово\"", "кінець;", "п'ять:"] },
    { id: "uk12", title: "Вільний текст", keys: "", words: ["сьогодні", "чудовий", "день", "щоб", "навчитися", "друкувати", "наосліп", "треба", "щодня", "тренуватися", "і", "не", "дивитися", "на", "клавіатуру", "весна", "місто", "сонце"] },
  ],
};

/** Generate exercise text for a lesson. `rand` is injectable for tests. */
export function generateText(lesson: Lesson, length = 120, rand: () => number = Math.random): string {
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)] as T;
  const parts: string[] = [];
  let len = 0;
  while (len < length) {
    let w: string;
    if (lesson.words && (lesson.keys === "" || rand() < 0.7)) w = pick(lesson.words);
    else {
      const chars = [...lesson.keys];
      const n = 2 + Math.floor(rand() * 4);
      w = Array.from({ length: n }, () => pick(chars)).join("");
    }
    parts.push(w);
    len += w.length + 1;
  }
  return parts.join(" ");
}

/** Words per minute: 5 characters = 1 word. */
export function calcWpm(correctChars: number, ms: number) {
  if (ms <= 0) return 0;
  return Math.round(correctChars / 5 / (ms / 60000));
}

export function calcAccuracy(total: number, errors: number) {
  if (total <= 0) return 100;
  return Math.max(0, Math.round(((total - errors) / total) * 100));
}
