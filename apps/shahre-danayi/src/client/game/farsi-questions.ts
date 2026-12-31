// ── QUESTION ENGINE — شهر فارسی ────────────────────────────

import type { EffectiveDifficulty } from "./difficulty";
import {
  END_E_WORDS,
  FORM_QUESTIONS,
  HOMOPHONE_ITEMS,
  KHWA_WORDS,
  LETTER_ENTRIES,
  LONG_VOWEL_ITEMS,
  NON_KHWA_WORDS,
  NON_TASHDID_WORDS,
  ODD_ONE_OUT_GROUPS,
  OPPOSITE_PAIRS,
  PERSIAN_ALPHABET,
  PLURAL_PAIRS,
  PRONOUN_ITEMS,
  PUNCTUATION_ITEMS,
  RHYME_GROUPS,
  SENTENCE_FILL_ITEMS,
  SENTENCE_TRAIN_BANK,
  SHORT_VOWEL_ITEMS,
  SPELLING_CHOICE_ITEMS,
  TASHDID_WORDS,
  WORD_BANK,
  type WordItem,
} from "./farsi-data";
import { fa } from "./format";

export type MatchPair = {
  id: string;
  left: string;
  right: string;
};

export type InteractivePayload =
  | { kind: "match_pairs"; pairs: MatchPair[] }
  | { kind: "word_builder"; target: string; emoji: string; tiles: string[] }
  | { kind: "sentence_train"; targetWords: string[]; shuffled: string[]; emoji: string };

export type Question = {
  mode: string;
  badge: string;
  prompt: string;
  emoji?: string;
  highlight?: string;
  subHighlight?: string;
  options: string[];
  answer: string;
  explain: string;
  interactive?: InteractivePayload;
};

export const INTERACTIVE_MODES = new Set(["lab_match", "lab_word_builder", "lab_sentence_train"]);

const PRAISES = [
  "آفرین قهرمان! عالی بود! 🌟",
  "هورا! کاملاً درست گفتی! 🎉",
  "چه باهوش! یک ستاره گرفتی! ⭐",
  "فوق‌العاده بود، ادامه بده! 🚀",
  "باریکلا! میلو بهت افتخار می‌کنه! 🦊",
  "دمت گرم! مثل یک ستاره می‌درخشی! ✨",
];

export function pickPraise(): string {
  return PRAISES[Math.floor(Math.random() * PRAISES.length)] ?? PRAISES[0]!;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)]!;
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function makeOptions(answer: string, pool: readonly string[], count = 4): string[] {
  const set = new Set<string>([answer]);
  const candidates = shuffle(pool.filter((x) => x !== answer));
  for (const item of candidates) {
    if (set.size >= count) break;
    set.add(item);
  }
  return shuffle([...set]);
}

function wordsForDiff(diff: EffectiveDifficulty): WordItem[] {
  if (diff === "easy") return WORD_BANK.filter((w) => w.level === 1);
  if (diff === "medium") return WORD_BANK.filter((w) => w.level <= 2);
  return WORD_BANK;
}

function displayWord(w: WordItem, diff: EffectiveDifficulty): string {
  return diff === "hard" ? w.word : (w.voweled ?? w.word);
}

// ── INDIVIDUAL GENERATORS ──────────────────────────────────

function genLetSound(diff: EffectiveDifficulty): Question {
  const w = pick(wordsForDiff(diff));
  const askEnd = diff !== "easy" && Math.random() < 0.4;
  const answer = askEnd ? w.lastLetter : w.firstLetter;
  const shown = displayWord(w, diff);
  const allLetters = PERSIAN_ALPHABET;
  return {
    mode: "let_sound",
    badge: "🍎 نشانه با چه صدایی؟",
    prompt: askEnd
      ? `کلمه‌ی «${shown}» با کدام نشانه تمام می‌شود؟`
      : `کلمه‌ی «${shown}» با کدام نشانه شروع می‌شود؟`,
    emoji: w.emoji,
    highlight: shown,
    options: makeOptions(answer, allLetters, 4),
    answer,
    explain: askEnd
      ? `کلمه‌ی «${w.word}» با نشانه‌ی «${answer}» تمام می‌شود.`
      : `کلمه‌ی «${w.word}» با نشانه‌ی «${answer}» شروع می‌شود.`,
  };
}

function genLetForms(): Question {
  const q = pick(FORM_QUESTIONS);
  return {
    mode: "let_forms",
    badge: "🧩 غیرآخر یا آخر؟",
    prompt: `کدام شکل برای ${q.pos} کلمه‌ی «${q.word}» درست است؟`,
    emoji: q.emoji,
    highlight: q.blanked,
    options: shuffle(q.options),
    answer: q.answer,
    explain: `در کلمه‌ی «${q.word}» شکل «${q.answer}» به کار می‌رود.`,
  };
}

function genLetMissing(diff: EffectiveDifficulty): Question {
  const pool = wordsForDiff(diff).filter(
    (w) => !w.word.includes("\u200c") && w.word.length >= 2 && w.word.length <= 5,
  );
  const w = pick(pool.length > 0 ? pool : WORD_BANK.filter((x) => !x.word.includes("\u200c")));
  const chars = [...w.word];
  const idx = randInt(0, chars.length - 1);
  const answer = chars[idx]!;
  const masked = chars.map((c, i) => (i === idx ? "⬜" : c)).join(" ");
  return {
    mode: "let_missing",
    badge: "✏️ حرفِ گمشده",
    prompt: "کدام حرف را به جای مربع بگذاریم؟",
    emoji: w.emoji,
    highlight: masked,
    options: makeOptions(answer, PERSIAN_ALPHABET, 4),
    answer,
    explain: `با گذاشتن «${answer}»، کلمه‌ی «${w.word}» ساخته می‌شود!`,
  };
}

function genLetOrder(diff: EffectiveDifficulty): Question {
  const maxStart = diff === "easy" ? 12 : PERSIAN_ALPHABET.length - 2;
  const idx = randInt(0, maxStart);
  const current = PERSIAN_ALPHABET[idx]!;
  const answer = PERSIAN_ALPHABET[idx + 1]!;
  return {
    mode: "let_order",
    badge: "🔢 ترتیب الفبا",
    prompt: `در الفبای فارسی، بعد از حرف «${current}» چه حرفی می‌آید؟`,
    highlight: `${current} ← ❓`,
    options: makeOptions(answer, PERSIAN_ALPHABET, 4),
    answer,
    explain: `در الفبای فارسی بعد از «${current}»، «${answer}» می‌آید.`,
  };
}

function genLetDots(): Question {
  const entry = pick(LETTER_ENTRIES);
  const answer = entry.dots === 0 ? "نقطه ندارد" : `${fa(entry.dots)} نقطه ${entry.dotPos}`;
  const choices = [
    "نقطه ندارد",
    "۱ نقطه بالا",
    "۱ نقطه پایین",
    "۲ نقطه بالا",
    "۲ نقطه پایین",
    "۳ نقطه بالا",
    "۳ نقطه پایین",
  ];
  return {
    mode: "let_dots",
    badge: "⚫ بازی نقطه‌ها",
    prompt: `حرف «${entry.char}» چند تا نقطه دارد و کجاست؟`,
    emoji: entry.emoji,
    highlight: entry.char,
    subHighlight: `مثل «${entry.example}»`,
    options: makeOptions(answer, choices, 4),
    answer,
    explain: `حرف «${entry.char}» ${answer}.`,
  };
}

function genVowShort(): Question {
  const item = pick(SHORT_VOWEL_ITEMS);
  const opts: string[] = ["ـَ (زِبَر)", "ـِ (زیر)", "ـُ (پیش)"];
  return {
    mode: "vow_short",
    badge: "🎶 مصوت‌های کوتاه",
    prompt: `حرف اول کلمه‌ی «${item.word}» چه صدای کوتاهی دارد؟`,
    emoji: item.emoji,
    highlight: item.word,
    options: shuffle(opts),
    answer: item.vowel,
    explain: `شکل با حرکت آن «${item.voweled}» است: ${item.vowel}.`,
  };
}

function genVowLong(): Question {
  const item = pick(LONG_VOWEL_ITEMS);
  return {
    mode: "vow_long",
    badge: "📢 مصوت‌های بلند",
    prompt: `در کلمه‌ی «${item.word}» کدام صدای کشیده وجود دارد؟`,
    emoji: item.emoji,
    highlight: item.word,
    options: ["آ / ا", "او / و", "ای / ی"],
    answer: item.vowel,
    explain: `در «${item.word}» مصوت بلند «${item.vowel}» شنیده می‌شود.`,
  };
}

function genVowEndE(): Question {
  const item = pick(END_E_WORDS);
  const answer = item.endsWithE ? "بله، با «ـه» تمام می‌شود" : "خیر، این‌طور نیست";
  return {
    mode: "vow_end_e",
    badge: "🏠 «ـه» آخر کلمه",
    prompt: `آیا کلمه‌ی «${item.word}» با صدای «اِ» («ـه») تمام می‌شود؟`,
    emoji: item.emoji,
    highlight: item.word,
    options: ["بله، با «ـه» تمام می‌شود", "خیر، این‌طور نیست"],
    answer,
    explain: item.endsWithE
      ? `آفرین! آخر «${item.word}» صدای «اِ» دارد و «ـه» نوشته می‌شود.`
      : `در «${item.word}» آخر کلمه صدای «اِ» نمی‌دهد.`,
  };
}

function genVowTashdid(): Question {
  const answer = pick(TASHDID_WORDS);
  const distractors = shuffle(NON_TASHDID_WORDS).slice(0, 3);
  return {
    mode: "vow_tashdid",
    badge: "💪 کشف تشدید (ّ)",
    prompt: "کدام کلمه تشدید (ّ) دارد و یک حرفش دو بار خوانده می‌شود؟",
    highlight: "ّ",
    options: shuffle([answer, ...distractors]),
    answer,
    explain: `کلمه‌ی «${answer}» تشدید دارد!`,
  };
}

function genSylCount(diff: EffectiveDifficulty): Question {
  const w = pick(wordsForDiff(diff));
  const count = w.syllables.length;
  const answer = `${fa(count)} بخش`;
  const opts = ["۱ بخش", "۲ بخش", "۳ بخش", "۴ بخش"];
  return {
    mode: "syl_count",
    badge: "👏 چند بخش دارد؟",
    prompt: `کلمه‌ی «${displayWord(w, diff)}» چند بخش دارد؟`,
    emoji: w.emoji,
    highlight: displayWord(w, diff),
    options: opts,
    answer,
    explain: `${w.syllables.join(" - ")} (${answer})`,
  };
}

function genSylCombine(diff: EffectiveDifficulty): Question {
  const pool = wordsForDiff(diff).filter((w) => w.syllables.length >= 2);
  const w = pick(pool.length > 0 ? pool : WORD_BANK.filter((x) => x.syllables.length >= 2));
  const allWords = WORD_BANK.filter((x) => x.syllables.length >= 2).map((x) => x.word);
  return {
    mode: "syl_combine",
    badge: "🔗 ترکیب و ساخت کلمه",
    prompt: "اگر این بخش‌ها را کنار هم بگذاریم چه کلمه‌ای ساخته می‌شود؟",
    emoji: w.emoji,
    highlight: w.syllables.join("  +  "),
    options: makeOptions(w.word, allWords, 4),
    answer: w.word,
    explain: `${w.syllables.join(" + ")} = «${w.word}»`,
  };
}

function genSylFirst(diff: EffectiveDifficulty): Question {
  const pool = wordsForDiff(diff).filter((w) => w.syllables.length >= 2);
  const w = pick(pool.length > 0 ? pool : WORD_BANK.filter((x) => x.syllables.length >= 2));
  const answer = w.syllables[0]!;
  const allFirsts = WORD_BANK.filter((x) => x.syllables.length >= 2).map((x) => x.syllables[0]!);
  return {
    mode: "syl_first",
    badge: "🏁 بخش اول کلمه",
    prompt: `بخش اول کلمه‌ی «${displayWord(w, diff)}» کدام است؟`,
    emoji: w.emoji,
    highlight: displayWord(w, diff),
    options: makeOptions(answer, allFirsts, 4),
    answer,
    explain: `بخش‌بندی: ${w.syllables.join(" - ")}`,
  };
}

function genVocPic(diff: EffectiveDifficulty): Question {
  const w = pick(wordsForDiff(diff));
  const pool = wordsForDiff(diff).map((x) => x.word);
  return {
    mode: "voc_pic",
    badge: "🖼️ تصویر و کلمه",
    prompt: "این شکل کدام کلمه است؟",
    emoji: w.emoji,
    highlight: "❓",
    options: makeOptions(w.word, pool, 4),
    answer: w.word,
    explain: `این شکل «${w.word}» است!`,
  };
}

function genVocOpposite(): Question {
  const pair = pick(OPPOSITE_PAIRS);
  const flip = Math.random() < 0.5;
  const word = flip ? pair[1] : pair[0];
  const answer = flip ? pair[0] : pair[1];
  const pool = OPPOSITE_PAIRS.flatMap(([a, b]) => [a, b]);
  return {
    mode: "voc_opposite",
    badge: "↔️ مخالف‌ها (ضد)",
    prompt: `مخالف کلمه‌ی «${word}» چیست؟`,
    highlight: word,
    options: makeOptions(answer, pool, 4),
    answer,
    explain: `مخالف «${word}»، «${answer}» است.`,
  };
}

function genVocPlural(): Question {
  const item = pick(PLURAL_PAIRS);
  const pool = PLURAL_PAIRS.map((p) => p.plural);
  return {
    mode: "voc_plural",
    badge: "🧺 مفرد و جمع",
    prompt: `جمع کلمه‌ی «${item.singular}» کدام است؟`,
    emoji: item.emoji,
    highlight: item.singular,
    options: makeOptions(item.plural, pool, 4),
    answer: item.plural,
    explain: `جمع «${item.singular}» می‌شود «${item.plural}».`,
  };
}

function genVocRhyme(): Question {
  const group = pick(RHYME_GROUPS);
  const [target, answer] = shuffle(group);
  const otherWords = RHYME_GROUPS.filter((g) => g !== group).flat();
  return {
    mode: "voc_rhyme",
    badge: "🎤 هم‌قافیه‌ها",
    prompt: `کدام کلمه با «${target}» هم‌قافیه است؟`,
    highlight: target!,
    options: makeOptions(answer!, otherWords, 4),
    answer: answer!,
    explain: `«${target}» و «${answer}» آخرشان هم‌صدا و هم‌قافیه است!`,
  };
}

function genVocOdd(): Question {
  const g = pick(ODD_ONE_OUT_GROUPS);
  return {
    mode: "voc_odd",
    badge: "🕵️ کلمه‌ی نامربوط",
    prompt: "کدام کلمه به بقیه نمی‌خورد؟",
    options: shuffle(g.items),
    answer: g.odd,
    explain: `بقیه «${g.category}» هستند، اما «${g.odd}» فرق دارد!`,
  };
}

function genSenFill(): Question {
  const item = pick(SENTENCE_FILL_ITEMS);
  return {
    mode: "sen_fill",
    badge: "📝 جای خالی در جمله",
    prompt: "کدام کلمه برای کامل کردن جمله مناسب است؟",
    emoji: item.emoji,
    highlight: item.template,
    options: shuffle(item.options),
    answer: item.answer,
    explain: item.template.replace("___", item.answer),
  };
}

function genSenPunct(): Question {
  const item = pick(PUNCTUATION_ITEMS);
  const answer = item.answer === "؟" ? "؟ (سوالی)" : ". (نقطه)";
  return {
    mode: "sen_punct",
    badge: "❓ نقطه یا علامت سوال؟",
    prompt: "آخر این جمله چه علامتی می‌گذاریم؟",
    highlight: `${item.sentence} ___`,
    options: [". (نقطه)", "؟ (سوالی)"],
    answer,
    explain: `${item.sentence}${item.answer}`,
  };
}

function genSenPronoun(): Question {
  const item = pick(PRONOUN_ITEMS);
  return {
    mode: "sen_pronoun",
    badge: "🙋 من، تو، او، ما",
    prompt: "فعل درست را انتخاب کن:",
    highlight: item.sentence,
    options: shuffle(item.options),
    answer: item.answer,
    explain: item.sentence.replace("___", item.answer),
  };
}

function genSplPairs(): Question {
  const item = pick(HOMOPHONE_ITEMS);
  return {
    mode: "spl_pairs",
    badge: "👯 دو شکل، یک صدا",
    prompt: "کدام نشانه برای املای درست این کلمه می‌آید؟",
    emoji: item.emoji,
    highlight: item.blanked,
    options: shuffle(item.options),
    answer: item.answer,
    explain: `املای درست: «${item.word}»`,
  };
}

function genSplChoose(): Question {
  const item = pick(SPELLING_CHOICE_ITEMS);
  return {
    mode: "spl_choose",
    badge: "🎯 کدام املا درست است؟",
    prompt: `املای درست «${item.correct}» کدام است؟`,
    emoji: item.emoji,
    options: shuffle([item.correct, ...item.wrong]),
    answer: item.correct,
    explain: `املای درست: «${item.correct}»`,
  };
}

function genSplKhwa(): Question {
  const answer = pick(KHWA_WORDS);
  const distractors = shuffle(NON_KHWA_WORDS).slice(0, 3);
  return {
    mode: "spl_khwa",
    badge: "😴 خانواده‌ی «خوا»",
    prompt: "کدام کلمه با «خوا» نوشته می‌شود؟",
    highlight: "خوا",
    options: shuffle([answer, ...distractors]),
    answer,
    explain: `«${answer}» از خانواده‌ی «خوا» است!`,
  };
}

// ── INTERACTIVE MINI-GAMES ─────────────────────────────────

function genLabMatch(diff: EffectiveDifficulty): Question {
  const pool = shuffle(wordsForDiff(diff));
  const usedWords = new Set<string>();
  const usedEmojis = new Set<string>();
  const pairs: MatchPair[] = [];
  for (const w of pool) {
    if (pairs.length >= 4) break;
    if (usedWords.has(w.word) || usedEmojis.has(w.emoji)) continue;
    usedWords.add(w.word);
    usedEmojis.add(w.emoji);
    pairs.push({ id: w.word, left: w.emoji, right: w.word });
  }
  return {
    mode: "lab_match",
    badge: "🃏 حافظه و جفت‌سازی",
    prompt: "هر تصویر را با کلمه‌ی درستش جفت کن!",
    options: [],
    answer: "done",
    explain: "آفرین! همه‌ی کارت‌ها را درست جفت کردی! 🎉",
    interactive: { kind: "match_pairs", pairs },
  };
}

function genLabWordBuilder(diff: EffectiveDifficulty): Question {
  const pool = wordsForDiff(diff).filter(
    (w) => !w.word.includes("\u200c") && w.word.length >= 2 && w.word.length <= 5,
  );
  const w = pick(pool.length > 0 ? pool : WORD_BANK.filter((x) => !x.word.includes("\u200c")));
  const letters = [...w.word];
  const extras = shuffle(PERSIAN_ALPHABET.filter((l) => !letters.includes(l))).slice(0, 2);
  const tiles = shuffle([...letters, ...extras]);
  return {
    mode: "lab_word_builder",
    badge: "🧱 حروف‌چین جادویی",
    prompt: "روی حروف به ترتیب بزن تا کلمه‌ی درست ساخته شود!",
    emoji: w.emoji,
    options: [],
    answer: w.word,
    explain: `آفرین! کلمه‌ی «${w.word}» را درست ساختی!`,
    interactive: { kind: "word_builder", target: w.word, emoji: w.emoji, tiles },
  };
}

function genLabSentenceTrain(): Question {
  const item = pick(SENTENCE_TRAIN_BANK);
  let shuffled = shuffle(item.words);
  if (shuffled.join(" ") === item.words.join(" ")) {
    shuffled = [...item.words].reverse();
  }
  return {
    mode: "lab_sentence_train",
    badge: "🚂 قطار جمله‌سازی",
    prompt: "واگن‌ها را به ترتیب درست بچین تا جمله ساخته شود!",
    emoji: item.emoji,
    options: [],
    answer: item.words.join(" "),
    explain: `آفرین! جمله‌ی «${item.words.join(" ")} .» ساخته شد!`,
    interactive: {
      kind: "sentence_train",
      targetWords: item.words,
      shuffled,
      emoji: item.emoji,
    },
  };
}

// ── DISPATCHER ─────────────────────────────────────────────

const STANDARD_MODES = [
  "let_sound",
  "let_forms",
  "let_missing",
  "let_order",
  "let_dots",
  "vow_short",
  "vow_long",
  "vow_end_e",
  "vow_tashdid",
  "syl_count",
  "syl_combine",
  "syl_first",
  "voc_pic",
  "voc_opposite",
  "voc_plural",
  "voc_rhyme",
  "voc_odd",
  "sen_fill",
  "sen_punct",
  "sen_pronoun",
  "spl_pairs",
  "spl_choose",
  "spl_khwa",
];

export function makeWorldQuestion(modeKey: string, diff: EffectiveDifficulty = "medium"): Question {
  switch (modeKey) {
    case "let_sound":
      return genLetSound(diff);
    case "let_forms":
      return genLetForms();
    case "let_missing":
      return genLetMissing(diff);
    case "let_order":
      return genLetOrder(diff);
    case "let_dots":
      return genLetDots();
    case "vow_short":
      return genVowShort();
    case "vow_long":
      return genVowLong();
    case "vow_end_e":
      return genVowEndE();
    case "vow_tashdid":
      return genVowTashdid();
    case "syl_count":
      return genSylCount(diff);
    case "syl_combine":
      return genSylCombine(diff);
    case "syl_first":
      return genSylFirst(diff);
    case "voc_pic":
      return genVocPic(diff);
    case "voc_opposite":
      return genVocOpposite();
    case "voc_plural":
      return genVocPlural();
    case "voc_rhyme":
      return genVocRhyme();
    case "voc_odd":
      return genVocOdd();
    case "sen_fill":
      return genSenFill();
    case "sen_punct":
      return genSenPunct();
    case "sen_pronoun":
      return genSenPronoun();
    case "spl_pairs":
      return genSplPairs();
    case "spl_choose":
      return genSplChoose();
    case "spl_khwa":
      return genSplKhwa();
    case "lab_match":
      return genLabMatch(diff);
    case "lab_word_builder":
      return genLabWordBuilder(diff);
    case "lab_sentence_train":
      return genLabSentenceTrain();
    case "farsi_mixed":
      return makeWorldQuestion(pick(STANDARD_MODES), diff);
    default:
      return genLetSound(diff);
  }
}

export function buildWorldQuestions(
  modeKey: string,
  diff: EffectiveDifficulty = "medium",
): Question[] {
  const count = modeKey === "farsi_mixed" ? 15 : INTERACTIVE_MODES.has(modeKey) ? 5 : 10;
  const list: Question[] = [];
  for (let i = 0; i < count; i++) {
    list.push(makeWorldQuestion(modeKey, diff));
  }
  return list;
}
