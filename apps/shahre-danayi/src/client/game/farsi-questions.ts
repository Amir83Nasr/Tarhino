// ── QUESTION ENGINE — شهر فارسی ────────────────────────────

import type { EffectiveDifficulty } from "./difficulty";
import {
  COMBINATION_CONSONANTS,
  COMBINATION_WORD_ITEMS,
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
  SPOT_DIFF_WORD_PAIRS,
  TASHDID_WORDS,
  TWO_PART_COMB_ITEMS,
  VOWEL_META,
  type VowelKey,
  WORD_BANK,
  type WordItem,
} from "./farsi-data";
import {
  G3_COMPOUND_ITEMS,
  G3_HOMOPHONE_ITEMS,
  G3_OPPOSITE_PAIRS,
  G3_PLURAL_PAIRS,
  G3_POEM_ITEMS,
  G3_PROVERB_ITEMS,
  G3_PUNCT_ITEMS,
  G3_READING_ITEMS,
  G3_RHYME_GROUPS,
  G3_RIDDLE_ITEMS,
  G3_SENTENCE_FILL_ITEMS,
  G3_SENTENCE_TRAIN_BANK,
  G3_SPELLING_ITEMS,
  G3_SYNONYMS,
  G3_TENSE_ITEMS,
  G3_VERB_ITEMS,
  G3_WORD_BANK,
  G3_WORD_FAMILY_ITEMS,
  type G3Punct,
} from "./farsi-g3-data";
import { fa } from "./format";

export type MatchPair = {
  id: string;
  left: string;
  right: string;
};

export type InteractivePayload =
  | { kind: "match_pairs"; pairs: MatchPair[] }
  | { kind: "word_builder"; target: string; emoji: string; tiles: string[] }
  | {
      kind: "comb_builder";
      targetParts: string[];
      targetWord: string;
      emoji: string;
      tiles: string[];
    }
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
  /** When true, options represent a grid where only one card is different (use index-safe styling) */
  spotDiff?: boolean;
  /** Optional row of cells for combination-table puzzles */
  tableCells?: string[];
  interactive?: InteractivePayload;
};

export const INTERACTIVE_MODES = new Set([
  "lab_match",
  "lab_word_builder",
  "lab_sentence_train",
  "cmb_builder",
  "g3f_match",
  "g3f_word_builder",
  "g3f_sentence_train",
]);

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
    prompt: "به شکل نگاه کن! کدام املا درست نوشته شده است؟",
    emoji: item.emoji,
    options: shuffle([item.correct, ...item.wrong]),
    answer: item.correct,
    explain: `املای درست: «${item.correct}»`,
  };
}

function genSplSpotDiff(diff: EffectiveDifficulty): Question {
  const pool =
    diff === "easy"
      ? SPOT_DIFF_WORD_PAIRS.filter((p) => p.level === 1)
      : diff === "medium"
        ? SPOT_DIFF_WORD_PAIRS.filter((p) => p.level <= 2)
        : SPOT_DIFF_WORD_PAIRS;
  const pair = pick(pool.length > 0 ? pool : SPOT_DIFF_WORD_PAIRS);
  const count = diff === "easy" ? 6 : diff === "medium" ? 6 : 9;
  const flip = Math.random() < 0.35;
  const sameWord = flip ? pair.diff : pair.same;
  const oddWord = flip ? pair.same : pair.diff;
  const items = Array.from({ length: count - 1 }, () => sameWord);
  items.push(oddWord);
  return {
    mode: "spl_spot_diff",
    badge: "👀 کلمه‌ی متفاوت",
    prompt: "کدام کلمه با بقیه متفاوت است؟ سریع پیدایش کن!",
    emoji: pair.emoji,
    options: shuffle(items),
    answer: oddWord,
    spotDiff: true,
    explain: `کلمه‌ی متفاوت «${oddWord}» بود؛ بقیه همه «${sameWord}» بودند!`,
  };
}

// ── COMBINATIONS GENERATORS (شهر ترکیبات) ──────────────────

function consonantsForDiff(diff: EffectiveDifficulty) {
  if (diff === "easy") return COMBINATION_CONSONANTS.filter((c) => c.level === 1);
  if (diff === "medium") return COMBINATION_CONSONANTS.filter((c) => c.level <= 2);
  return COMBINATION_CONSONANTS;
}

function genCmbVowelJoin(diff: EffectiveDifficulty): Question {
  const pool = consonantsForDiff(diff);
  const c = pick(pool);
  const v = pick(VOWEL_META);
  const answer = c.forms[v.key];
  const sameConsonant = VOWEL_META.map((vm) => c.forms[vm.key]);
  const otherConsonant = pick(pool.filter((x) => x.char !== c.char));
  const candidates = [...sameConsonant, otherConsonant.forms[v.key]];
  return {
    mode: "cmb_vowel_join",
    badge: "➕ ترکیب نشانه و صدا",
    prompt: `اگر «${c.char}» را با صدای «${v.symbol}» ترکیب کنیم چه می‌شود؟`,
    highlight: `${c.char}  +  ${v.symbol}  =  ❓`,
    subHighlight: v.isLong ? "مصوت بلند" : "مصوت کوتاه",
    options: makeOptions(answer, candidates, 4),
    answer,
    explain: `ترکیب «${c.char}» + «${v.symbol}» می‌شود «${answer}»!`,
  };
}

function genCmbSplit(diff: EffectiveDifficulty): Question {
  const pool = consonantsForDiff(diff);
  const c = pick(pool);
  const v = pick(VOWEL_META);
  const combined = c.forms[v.key];
  const answer = `${c.char} + ${v.symbol}`;
  const distractors = new Set<string>([answer]);
  const sameConsonantSplits = shuffle(VOWEL_META.filter((vm) => vm.key !== v.key));
  for (const vm of sameConsonantSplits) {
    if (distractors.size >= 3) break;
    distractors.add(`${c.char} + ${vm.symbol}`);
  }
  const otherC = pick(pool.filter((x) => x.char !== c.char));
  distractors.add(`${otherC.char} + ${v.symbol}`);
  return {
    mode: "cmb_split",
    badge: "✂️ تکه‌تکه کردن ترکیب",
    prompt: `ترکیب «${combined}» از کدام نشانه و کدام صدا ساخته شده است؟`,
    highlight: combined,
    subHighlight: v.isLong ? "با مصوت بلند" : "با مصوت کوتاه",
    options: shuffle([...distractors]),
    answer,
    explain: `«${combined}» از «${c.char} + ${v.symbol}» ساخته شده است.`,
  };
}

function genCmbTwoPart(diff: EffectiveDifficulty): Question {
  const pool =
    diff === "easy" ? TWO_PART_COMB_ITEMS.filter((x) => x.level === 1) : TWO_PART_COMB_ITEMS;
  const item = pick(pool.length > 0 ? pool : TWO_PART_COMB_ITEMS);
  const allWords = TWO_PART_COMB_ITEMS.map((x) => x.word);
  return {
    mode: "cmb_two_part",
    badge: "🔗 ترکیب دو بخش کوتاه",
    prompt: "اگر این دو بخش را به هم بچسبانیم چه کلمه‌ای ساخته می‌شود؟",
    emoji: item.emoji,
    highlight: `${item.first}  +  ${item.second}  =  ❓`,
    options: makeOptions(item.word, allWords, 4),
    answer: item.word,
    explain: `${item.first} + ${item.second} = «${item.word}»!`,
  };
}

function genCmbBuildWord(diff: EffectiveDifficulty): Question {
  const pool =
    diff === "easy"
      ? COMBINATION_WORD_ITEMS.filter((x) => x.level === 1)
      : diff === "medium"
        ? COMBINATION_WORD_ITEMS.filter((x) => x.level <= 2)
        : COMBINATION_WORD_ITEMS;
  const item = pick(pool.length > 0 ? pool : COMBINATION_WORD_ITEMS);
  const allWords = COMBINATION_WORD_ITEMS.map((x) => x.word);
  return {
    mode: "cmb_build_word",
    badge: "🏗️ ترکیب‌سازی کلمه‌ها",
    prompt: "از ترکیب این بخش‌ها کدام کلمه ساخته می‌شود؟",
    emoji: item.emoji,
    highlight: item.parts.join("  +  "),
    options: makeOptions(item.word, allWords, 4),
    answer: item.word,
    explain: `${item.parts.join(" + ")} = «${item.word}»!`,
  };
}

function genCmbTableMissing(diff: EffectiveDifficulty): Question {
  const pool = consonantsForDiff(diff);
  const rowMode = Math.random() < 0.55;

  if (rowMode) {
    // Fixed consonant, all 6 vowel forms in a row
    const c = pick(pool);
    const missingIdx = randInt(0, VOWEL_META.length - 1);
    const missingVowel: VowelKey = VOWEL_META[missingIdx]!.key;
    const answer = c.forms[missingVowel];
    const tableCells = VOWEL_META.map((vm, i) => (i === missingIdx ? "❓" : c.forms[vm.key]));
    const otherC = pick(pool.filter((x) => x.char !== c.char));
    const candidates = [...VOWEL_META.map((vm) => c.forms[vm.key]), otherC.forms[missingVowel]];
    return {
      mode: "cmb_table_missing",
      badge: "🔢 جدول ترکیبات",
      prompt: `در ردیف ترکیبات نشانه‌ی «${c.char}»، جای علامت سوال چه ترکیبی است؟`,
      tableCells,
      subHighlight: `صداهای: ${VOWEL_META.map((v) => v.symbol).join(" ، ")}`,
      options: makeOptions(answer, candidates, 4),
      answer,
      explain: `در ردیف «${c.char}»، ترکیب درست «${answer}» (${c.char} + ${VOWEL_META[missingIdx]!.symbol}) است!`,
    };
  }

  // Fixed vowel, 5 consonants in a column
  const v = pick(VOWEL_META);
  const chosen = shuffle(pool).slice(0, 5);
  const missingIdx = randInt(0, chosen.length - 1);
  const missingC = chosen[missingIdx]!;
  const answer = missingC.forms[v.key];
  const tableCells = chosen.map((c, i) => (i === missingIdx ? "❓" : c.forms[v.key]));
  const distractors = VOWEL_META.map((vm) => missingC.forms[vm.key]);
  return {
    mode: "cmb_table_missing",
    badge: "🔢 جدول ترکیبات",
    prompt: `همه‌ی این ترکیب‌ها با صدای «${v.symbol}» هستند! جای خالی برای «${missingC.char}» چیست؟`,
    tableCells,
    subHighlight: `نشانه‌های: ${chosen.map((c) => c.char).join(" ، ")}`,
    options: makeOptions(answer, distractors, 4),
    answer,
    explain: `ترکیب «${missingC.char}» با «${v.symbol}» می‌شود «${answer}»!`,
  };
}

function genCmbBuilder(diff: EffectiveDifficulty): Question {
  const pool =
    diff === "easy"
      ? COMBINATION_WORD_ITEMS.filter((x) => x.level === 1 && x.parts.length === 2)
      : diff === "medium"
        ? COMBINATION_WORD_ITEMS.filter((x) => x.level <= 2)
        : COMBINATION_WORD_ITEMS;
  const item = pick(pool.length > 0 ? pool : COMBINATION_WORD_ITEMS);
  const allParts = COMBINATION_WORD_ITEMS.flatMap((x) => x.parts).filter(
    (p) => !item.parts.includes(p),
  );
  const extras = shuffle([...new Set(allParts)]).slice(0, 2);
  const tiles = shuffle([...item.parts, ...extras]);
  return {
    mode: "cmb_builder",
    badge: "🧱 سازنده‌ی ترکیبات",
    prompt: "روی کارت‌های ترکیبی به ترتیب بزن تا کلمه‌ی درست ساخته شود!",
    emoji: item.emoji,
    options: [],
    answer: item.word,
    explain: `آفرین! با ترکیب «${item.parts.join(" + ")}» کلمه‌ی «${item.word}» ساخته شد!`,
    interactive: {
      kind: "comb_builder",
      targetParts: item.parts,
      targetWord: item.word,
      emoji: item.emoji,
      tiles,
    },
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

// ── GRADE 3 GENERATORS ─────────────────────────────────────

function genG3Synonym(): Question {
  const item = pick(G3_SYNONYMS);
  const pool = G3_SYNONYMS.map((x) => x.synonym);
  return {
    mode: "g3f_synonym",
    badge: "📚 هم‌معنی",
    prompt: `کدام کلمه هم‌معنی «${item.word}» است؟`,
    emoji: item.emoji,
    highlight: item.word,
    options: makeOptions(item.synonym, pool, 4),
    answer: item.synonym,
    explain: `«${item.word}» و «${item.synonym}» هم‌معنی هستند.`,
  };
}

function genG3Opposite(): Question {
  const pair = pick(G3_OPPOSITE_PAIRS);
  const flip = Math.random() < 0.5;
  const word = flip ? pair[1] : pair[0];
  const answer = flip ? pair[0] : pair[1];
  const pool = G3_OPPOSITE_PAIRS.flatMap(([a, b]) => [a, b]);
  return {
    mode: "g3f_opposite",
    badge: "↔️ متضاد",
    prompt: `متضاد کلمه‌ی «${word}» کدام است؟`,
    highlight: word,
    options: makeOptions(answer, pool, 4),
    answer,
    explain: `متضاد «${word}»، «${answer}» است.`,
  };
}

function genG3Compound(): Question {
  const item = pick(G3_COMPOUND_ITEMS);
  return {
    mode: "g3f_compound",
    badge: "🧩 کلمه‌ی مرکب",
    prompt: `کلمه‌ی «${item.word}» از کدام دو کلمه ساخته شده است؟`,
    emoji: item.emoji,
    highlight: item.word,
    options: shuffle(item.options),
    answer: item.answer,
    explain: `«${item.word}» از «${item.answer}» ساخته شده است.`,
  };
}

function genG3WordFamily(): Question {
  const item = pick(G3_WORD_FAMILY_ITEMS);
  return {
    mode: "g3f_word_family",
    badge: "👨‍👩‍👧 هم‌خانواده‌ها",
    prompt: `کدام کلمه با «${item.root}» هم‌خانواده است؟`,
    emoji: item.emoji,
    highlight: item.root,
    options: shuffle(item.options),
    answer: item.answer,
    explain: `«${item.answer}» با «${item.root}» هم‌خانواده است.`,
  };
}

function genG3Verb(): Question {
  const item = pick(G3_VERB_ITEMS);
  const pool = G3_VERB_ITEMS.map((x) => x.verb);
  return {
    mode: "g3f_verb",
    badge: "🏃 فعل جمله",
    prompt: "در این جمله، فعل کدام کلمه است؟",
    emoji: item.emoji,
    highlight: item.sentence,
    options: makeOptions(item.verb, pool, 4),
    answer: item.verb,
    explain: `فعل جمله «${item.verb}» است؛ این کلمه کاری را نشان می‌دهد که انجام شده است.`,
  };
}

function genG3Tense(): Question {
  const item = pick(G3_TENSE_ITEMS);
  return {
    mode: "g3f_tense",
    badge: "⏳ زمان فعل",
    prompt: "این جمله مربوط به کدام زمان است؟",
    emoji: item.emoji,
    highlight: item.sentence,
    options: shuffle(["گذشته", "حال", "آینده"]),
    answer: item.answer,
    explain: `این جمله درباره‌ی زمان «${item.answer}» است.`,
  };
}

const PUNCT_LABELS: Record<G3Punct, string> = {
  ".": ". (خبری)",
  "؟": "؟ (پرسشی)",
  "!": "! (تعجبی)",
};

function genG3Punct(): Question {
  const item = pick(G3_PUNCT_ITEMS);
  const answer = PUNCT_LABELS[item.answer];
  return {
    mode: "g3f_punct",
    badge: "❓ نشانه‌های نگارشی",
    prompt: "آخر این جمله کدام علامت می‌آید؟",
    highlight: `${item.sentence} ___`,
    options: shuffle([PUNCT_LABELS["."], PUNCT_LABELS["؟"], PUNCT_LABELS["!"]]),
    answer,
    explain: `جمله‌ی «${item.sentence}${item.answer}» با علامت «${item.answer}» تمام می‌شود.`,
  };
}

function genG3Plural(): Question {
  const item = pick(G3_PLURAL_PAIRS);
  const pool = G3_PLURAL_PAIRS.map((p) => p.plural);
  return {
    mode: "g3f_plural",
    badge: "🧺 مفرد و جمع",
    prompt: `جمع کلمه‌ی «${item.singular}» کدام است؟`,
    emoji: item.emoji,
    highlight: item.singular,
    options: makeOptions(item.plural, pool, 4),
    answer: item.plural,
    explain: `جمع «${item.singular}» می‌شود «${item.plural}».`,
  };
}

function genG3Reading(): Question {
  const item = pick(G3_READING_ITEMS);
  return {
    mode: "g3f_reading",
    badge: "📖 درک متن",
    prompt: item.question,
    emoji: item.emoji,
    highlight: item.passage,
    options: shuffle(item.options),
    answer: item.answer,
    explain: `پاسخ درست: «${item.answer}»`,
  };
}

function genG3Fill(): Question {
  const item = pick(G3_SENTENCE_FILL_ITEMS);
  return {
    mode: "g3f_fill",
    badge: "📝 جای خالی در جمله",
    prompt: "کدام کلمه برای کامل کردن جمله مناسب است؟",
    emoji: item.emoji,
    highlight: item.template,
    options: shuffle(item.options),
    answer: item.answer,
    explain: item.template.replace("___", item.answer),
  };
}

function genG3Riddle(): Question {
  const item = pick(G3_RIDDLE_ITEMS);
  const pool = G3_RIDDLE_ITEMS.map((x) => x.answer);
  return {
    mode: "g3f_riddle",
    badge: "🧠 چیستان",
    prompt: item.question,
    emoji: "❓",
    highlight: "❓",
    options: makeOptions(item.answer, pool, 4),
    answer: item.answer,
    explain: `جواب چیستان «${item.answer}» است.`,
  };
}

function genG3SpellChoose(): Question {
  const item = pick(G3_SPELLING_ITEMS);
  return {
    mode: "g3f_spell_choose",
    badge: "🎯 کدام املا درست است؟",
    prompt: "کدام کلمه درست نوشته شده است؟",
    emoji: item.emoji,
    options: shuffle([item.correct, ...item.wrong]),
    answer: item.correct,
    explain: `املای درست: «${item.correct}»`,
  };
}

function genG3Homophone(): Question {
  const item = pick(G3_HOMOPHONE_ITEMS);
  return {
    mode: "g3f_homophone",
    badge: "👯 دو شکل، یک صدا",
    prompt: "کدام نشانه برای املای درست این کلمه می‌آید؟",
    emoji: item.emoji,
    highlight: item.blanked,
    options: shuffle(item.options),
    answer: item.answer,
    explain: `املای درست: «${item.word}»`,
  };
}

function g3WordsForDiff(diff: EffectiveDifficulty): { word: string; emoji: string }[] {
  if (diff === "easy") return G3_WORD_BANK.filter((w) => w.word.length <= 5);
  if (diff === "medium") return G3_WORD_BANK.filter((w) => w.word.length <= 7);
  return G3_WORD_BANK;
}

function genG3MissingLetter(diff: EffectiveDifficulty): Question {
  const pool = g3WordsForDiff(diff).filter((w) => !w.word.includes("\u200c") && w.word.length >= 4);
  const item = pick(
    pool.length > 0 ? pool : G3_WORD_BANK.filter((x) => !x.word.includes("\u200c")),
  );
  const chars = [...item.word];
  const idx = randInt(0, chars.length - 1);
  const answer = chars[idx]!;
  const masked = chars.map((c, i) => (i === idx ? "⬜" : c)).join(" ");
  return {
    mode: "g3f_missing_letter",
    badge: "✏️ حرفِ گمشده",
    prompt: "کدام حرف را به جای مربع بگذاریم؟",
    emoji: item.emoji,
    highlight: masked,
    options: makeOptions(answer, PERSIAN_ALPHABET, 4),
    answer,
    explain: `با گذاشتن «${answer}»، کلمه‌ی «${item.word}» ساخته می‌شود!`,
  };
}

function genG3Poem(): Question {
  const item = pick(G3_POEM_ITEMS);
  return {
    mode: "g3f_poem",
    badge: "🎵 شعر و بیت",
    prompt: "کدام کلمه در جای خالی این بیت می‌آید؟",
    emoji: item.emoji,
    highlight: item.template,
    options: shuffle(item.options),
    answer: item.answer,
    explain: item.template.replace("___", item.answer),
  };
}

function genG3Proverb(): Question {
  const item = pick(G3_PROVERB_ITEMS);
  const pool = G3_PROVERB_ITEMS.map((x) => x.meaning);
  return {
    mode: "g3f_proverb",
    badge: "💡 ضرب‌المثل",
    prompt: `معنی ضرب‌المثل «${item.proverb}» کدام است؟`,
    emoji: item.emoji,
    highlight: item.proverb,
    options: makeOptions(item.meaning, pool, 4),
    answer: item.meaning,
    explain: `«${item.proverb}» یعنی: ${item.meaning}.`,
  };
}

function genG3Rhyme(): Question {
  const group = pick(G3_RHYME_GROUPS);
  const [target, answer] = shuffle(group);
  const otherWords = G3_RHYME_GROUPS.filter((g) => g !== group).flat();
  return {
    mode: "g3f_rhyme",
    badge: "🎤 هم‌قافیه‌ها",
    prompt: `کدام کلمه با «${target}» هم‌قافیه است؟`,
    highlight: target!,
    options: makeOptions(answer!, otherWords, 4),
    answer: answer!,
    explain: `«${target}» و «${answer}» آخرشان هم‌صدا و هم‌قافیه است!`,
  };
}

function genG3Match(): Question {
  const pool = shuffle(G3_SYNONYMS);
  const pairs: MatchPair[] = [];
  for (const item of pool) {
    if (pairs.length >= 4) break;
    pairs.push({ id: item.word, left: `${item.emoji} ${item.word}`, right: item.synonym });
  }
  return {
    mode: "g3f_match",
    badge: "🃏 حافظه و جفت‌سازی",
    prompt: "هر کلمه را با هم‌معنی‌اش جفت کن!",
    options: [],
    answer: "done",
    explain: "آفرین! همه‌ی کلمه‌ها را با هم‌معنی‌شان درست جفت کردی! 🎉",
    interactive: { kind: "match_pairs", pairs },
  };
}

function genG3WordBuilder(diff: EffectiveDifficulty): Question {
  const pool = g3WordsForDiff(diff).filter(
    (w) => !w.word.includes("\u200c") && w.word.length >= 3 && w.word.length <= 8,
  );
  const item = pick(
    pool.length > 0 ? pool : G3_WORD_BANK.filter((x) => !x.word.includes("\u200c")),
  );
  const letters = [...item.word];
  const extras = shuffle(PERSIAN_ALPHABET.filter((l) => !letters.includes(l))).slice(0, 2);
  const tiles = shuffle([...letters, ...extras]);
  return {
    mode: "g3f_word_builder",
    badge: "🧱 حروف‌چین جادویی",
    prompt: "روی حروف به ترتیب بزن تا کلمه‌ی درست ساخته شود!",
    emoji: item.emoji,
    options: [],
    answer: item.word,
    explain: `آفرین! کلمه‌ی «${item.word}» را درست ساختی!`,
    interactive: { kind: "word_builder", target: item.word, emoji: item.emoji, tiles },
  };
}

function genG3SentenceTrain(): Question {
  const item = pick(G3_SENTENCE_TRAIN_BANK);
  let shuffled = shuffle(item.words);
  if (shuffled.join(" ") === item.words.join(" ")) {
    shuffled = [...item.words].reverse();
  }
  return {
    mode: "g3f_sentence_train",
    badge: "🚂 قطار جمله‌سازی",
    prompt: "واگن‌ها را به ترتیب درست بچین تا جمله ساخته شود!",
    emoji: item.emoji,
    options: [],
    answer: item.words.join(" "),
    explain: `آفرین! جمله‌ی «${item.words.join(" ")}» ساخته شد!`,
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
  "cmb_vowel_join",
  "cmb_split",
  "cmb_two_part",
  "cmb_build_word",
  "cmb_table_missing",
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
  "spl_spot_diff",
  "spl_khwa",
];

const G3_STANDARD_MODES = [
  "g3f_synonym",
  "g3f_opposite",
  "g3f_compound",
  "g3f_word_family",
  "g3f_verb",
  "g3f_tense",
  "g3f_punct",
  "g3f_plural",
  "g3f_reading",
  "g3f_fill",
  "g3f_riddle",
  "g3f_spell_choose",
  "g3f_homophone",
  "g3f_missing_letter",
  "g3f_poem",
  "g3f_proverb",
  "g3f_rhyme",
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
    case "spl_spot_diff":
      return genSplSpotDiff(diff);
    case "spl_khwa":
      return genSplKhwa();
    case "cmb_vowel_join":
      return genCmbVowelJoin(diff);
    case "cmb_split":
      return genCmbSplit(diff);
    case "cmb_two_part":
      return genCmbTwoPart(diff);
    case "cmb_build_word":
      return genCmbBuildWord(diff);
    case "cmb_table_missing":
      return genCmbTableMissing(diff);
    case "cmb_builder":
      return genCmbBuilder(diff);
    case "lab_match":
      return genLabMatch(diff);
    case "lab_word_builder":
      return genLabWordBuilder(diff);
    case "lab_sentence_train":
      return genLabSentenceTrain();
    case "farsi_mixed":
      return makeWorldQuestion(pick(STANDARD_MODES), diff);
    case "g3f_synonym":
      return genG3Synonym();
    case "g3f_opposite":
      return genG3Opposite();
    case "g3f_compound":
      return genG3Compound();
    case "g3f_word_family":
      return genG3WordFamily();
    case "g3f_verb":
      return genG3Verb();
    case "g3f_tense":
      return genG3Tense();
    case "g3f_punct":
      return genG3Punct();
    case "g3f_plural":
      return genG3Plural();
    case "g3f_reading":
      return genG3Reading();
    case "g3f_fill":
      return genG3Fill();
    case "g3f_riddle":
      return genG3Riddle();
    case "g3f_spell_choose":
      return genG3SpellChoose();
    case "g3f_homophone":
      return genG3Homophone();
    case "g3f_missing_letter":
      return genG3MissingLetter(diff);
    case "g3f_poem":
      return genG3Poem();
    case "g3f_proverb":
      return genG3Proverb();
    case "g3f_rhyme":
      return genG3Rhyme();
    case "g3f_match":
      return genG3Match();
    case "g3f_word_builder":
      return genG3WordBuilder(diff);
    case "g3f_sentence_train":
      return genG3SentenceTrain();
    case "g3f_mixed":
      return makeWorldQuestion(pick(G3_STANDARD_MODES), diff);
    default:
      return genLetSound(diff);
  }
}

export function getQuestionSignature(q: Question): string {
  if (q.interactive) {
    if (q.interactive.kind === "match_pairs") {
      return `${q.mode}:${q.interactive.pairs
        .map((p) => p.id)
        .sort()
        .join("|")}`;
    }
    if (q.interactive.kind === "word_builder") {
      return `${q.mode}:${q.interactive.target}`;
    }
    if (q.interactive.kind === "comb_builder") {
      return `${q.mode}:${q.interactive.targetWord}`;
    }
    return `${q.mode}:${q.interactive.targetWords.join(" ")}`;
  }
  return `${q.mode}|${q.prompt}|${q.highlight ?? ""}|${q.answer}`;
}

const SHARED_HIGHLIGHTS = new Set(["خوا", "ّ", "❓"]);

function getQuestionItemKey(q: Question): string {
  if (q.interactive) return getQuestionSignature(q);
  if (q.highlight && !SHARED_HIGHLIGHTS.has(q.highlight)) {
    return `${q.mode}:hl:${q.highlight}`;
  }
  return `${q.mode}:ans:${q.answer}`;
}

export function buildWorldQuestions(
  modeKey: string,
  diff: EffectiveDifficulty = "medium",
): Question[] {
  const isMixed = modeKey === "farsi_mixed" || modeKey === "g3f_mixed";
  const count = isMixed ? 15 : INTERACTIVE_MODES.has(modeKey) ? 5 : 10;

  if (isMixed) {
    const modePool = modeKey === "farsi_mixed" ? STANDARD_MODES : G3_STANDARD_MODES;
    const pickedModes = shuffle(modePool).slice(0, count);
    const list: Question[] = [];
    const seenItems = new Set<string>();
    let prevAns = "";
    for (const m of pickedModes) {
      let chosen = makeWorldQuestion(m, diff);
      for (let attempt = 0; attempt < 25; attempt++) {
        const next = makeWorldQuestion(m, diff);
        const itemKey = getQuestionItemKey(next);
        if (!seenItems.has(itemKey) && next.answer !== prevAns) {
          chosen = next;
          break;
        }
        if (chosen.answer === prevAns && next.answer !== prevAns) {
          chosen = next;
        }
      }
      seenItems.add(getQuestionItemKey(chosen));
      prevAns = chosen.answer;
      list.push(chosen);
    }
    return list;
  }

  const list: Question[] = [];
  const seenSig = new Set<string>();
  const seenItem = new Set<string>();
  let prevSig = "";
  let prevAns = "";
  const maxAttempts = 100;

  for (let i = 0; i < count; i++) {
    let best: Question | null = null;
    let bestSig = "";
    let bestItem = "";
    let bestScore = -1;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const next = makeWorldQuestion(modeKey, diff);
      const sig = getQuestionSignature(next);
      const itemKey = getQuestionItemKey(next);
      const freshSig = !seenSig.has(sig);
      const freshItem = !seenItem.has(itemKey);
      const diffPrevSig = sig !== prevSig;
      const diffPrevAns = next.answer !== prevAns;

      // Perfect match: unique question, unique target word/item, and different from previous answer.
      if (freshSig && freshItem && diffPrevSig && diffPrevAns) {
        best = next;
        bestSig = sig;
        bestItem = itemKey;
        bestScore = 100;
        break;
      }

      const score =
        (diffPrevSig ? 40 : 0) +
        (freshSig ? 25 : 0) +
        (freshItem ? 20 : 0) +
        (diffPrevAns ? 10 : 0);
      if (score > bestScore) {
        best = next;
        bestSig = sig;
        bestItem = itemKey;
        bestScore = score;
      }
    }

    if (seenSig.has(bestSig)) {
      seenSig.clear();
      seenItem.clear();
    }

    const chosen = best!;
    seenSig.add(bestSig);
    seenItem.add(bestItem);
    prevSig = bestSig;
    prevAns = chosen.answer;
    list.push(chosen);
  }
  return list;
}
