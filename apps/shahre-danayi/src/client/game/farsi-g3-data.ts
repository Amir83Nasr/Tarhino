// ── IRANIAN GRADE 3 PERSIAN CURRICULUM DATA ────────────────
// Vocabulary (synonyms, antonyms, word families, compounds),
// grammar (verbs, tenses, punctuation, plurals), reading
// comprehension, riddles, spelling, poems, and proverbs aligned
// with «فارسی سوم دبستان».

export type G3SynonymItem = {
  word: string;
  synonym: string;
  emoji: string;
};

export const G3_SYNONYMS: G3SynonymItem[] = [
  { word: "شاد", synonym: "خوشحال", emoji: "😄" },
  { word: "غمگین", synonym: "ناراحت", emoji: "😢" },
  { word: "زیبا", synonym: "قشنگ", emoji: "🌸" },
  { word: "سخت", synonym: "دشوار", emoji: "⛰️" },
  { word: "آسان", synonym: "راحت", emoji: "🍃" },
  { word: "سریع", synonym: "تند", emoji: "⚡" },
  { word: "دانا", synonym: "باهوش", emoji: "🧠" },
  { word: "شجاع", synonym: "دلیر", emoji: "🦁" },
  { word: "تلاش", synonym: "کوشش", emoji: "💪" },
  { word: "پیروز", synonym: "برنده", emoji: "🏆" },
  { word: "دوست", synonym: "رفیق", emoji: "🤝" },
  { word: "خانه", synonym: "منزل", emoji: "🏠" },
  { word: "مدرسه", synonym: "آموزشگاه", emoji: "🏫" },
  { word: "خورشید", synonym: "آفتاب", emoji: "☀️" },
  { word: "آغاز", synonym: "شروع", emoji: "🚀" },
  { word: "سپاس", synonym: "تشکر", emoji: "🙏" },
  { word: "فرمان", synonym: "دستور", emoji: "📢" },
  { word: "اندیشه", synonym: "فکر", emoji: "💭" },
  { word: "سرزمین", synonym: "وطن", emoji: "🗺️" },
  { word: "مهربان", synonym: "دلسوز", emoji: "💗" },
  { word: "پاک", synonym: "تمیز", emoji: "✨" },
  { word: "کهنه", synonym: "قدیمی", emoji: "📜" },
  { word: "تازه", synonym: "نو", emoji: "🌱" },
  { word: "فراوان", synonym: "بسیار", emoji: "🔢" },
  { word: "کم", synonym: "اندک", emoji: "🤏" },
  { word: "پاسخ", synonym: "جواب", emoji: "💬" },
  { word: "پنهان", synonym: "مخفی", emoji: "🙈" },
  { word: "آشکار", synonym: "نمایان", emoji: "👀" },
  { word: "باغ", synonym: "بوستان", emoji: "🌳" },
];

export const G3_OPPOSITE_PAIRS: [string, string][] = [
  ["شاد", "غمگین"],
  ["زیبا", "زشت"],
  ["بزرگ", "کوچک"],
  ["دور", "نزدیک"],
  ["سرد", "گرم"],
  ["روز", "شب"],
  ["روشن", "تاریک"],
  ["دانا", "نادان"],
  ["شجاع", "ترسو"],
  ["قوی", "ضعیف"],
  ["سخت", "آسان"],
  ["تند", "کند"],
  ["پیر", "جوان"],
  ["آغاز", "پایان"],
  ["بالا", "پایین"],
  ["سالم", "بیمار"],
  ["پاک", "آلوده"],
  ["کم", "زیاد"],
  ["پر", "خالی"],
  ["خیس", "خشک"],
  ["گرسنه", "سیر"],
  ["مهربان", "بداخلاق"],
  ["راست", "کج"],
];

export type G3ChoiceItem = {
  answer: string;
  options: string[];
  emoji: string;
};

export const G3_COMPOUND_ITEMS: {
  word: string;
  answer: string;
  options: string[];
  emoji: string;
}[] = [
  {
    word: "کتابخانه",
    answer: "کتاب + خانه",
    options: ["کتاب + خانه", "کتاب + نامه", "کاتب + خانه", "کلاس + خانه"],
    emoji: "📚",
  },
  {
    word: "ورزشگاه",
    answer: "ورزش + گاه",
    options: ["ورزش + گاه", "ورزش + گام", "ورزش + کار", "ورز + شگاه"],
    emoji: "🏟️",
  },
  {
    word: "دستمال",
    answer: "دست + مال",
    options: ["دست + مال", "دست + حال", "دست + سال", "دشت + مال"],
    emoji: "🧼",
  },
  {
    word: "باغبان",
    answer: "باغ + بان",
    options: ["باغ + بان", "باغ + بام", "باغ + بار", "بال + بان"],
    emoji: "🧑‍🌾",
  },
  {
    word: "گلستان",
    answer: "گل + ستان",
    options: ["گل + ستان", "گل + ستاره", "گل + دانه", "گل + فشان"],
    emoji: "🌷",
  },
  {
    word: "نان‌پز",
    answer: "نان + پز",
    options: ["نان + پز", "نان + ساز", "نان + مال", "نان + کار"],
    emoji: "🥖",
  },
  {
    word: "گلخانه",
    answer: "گل + خانه",
    options: ["گل + خانه", "گل + نامه", "گل + چمن", "خانه + باغ"],
    emoji: "🪴",
  },
  {
    word: "مهربان",
    answer: "مهر + بان",
    options: ["مهر + بان", "مهر + ماه", "مهر + بار", "مهر + تاب"],
    emoji: "💗",
  },
  {
    word: "صبحگاه",
    answer: "صبح + گاه",
    options: ["صبح + گاه", "صبح + گام", "صبح + کار", "صبح + تاب"],
    emoji: "🌅",
  },
  {
    word: "کوهستان",
    answer: "کوه + ستان",
    options: ["کوه + ستان", "کوه + ساز", "کوه + پایه", "کوه + نورد"],
    emoji: "⛰️",
  },
  {
    word: "دست‌نوشته",
    answer: "دست + نوشته",
    options: ["دست + نوشته", "دست + خوانده", "دست + گفتار", "دست + کار"],
    emoji: "✍️",
  },
];

export const G3_WORD_FAMILY_ITEMS: (G3ChoiceItem & { root: string })[] = [
  {
    root: "کتاب",
    answer: "کتابدار",
    options: ["کتابدار", "کاغذ", "قلم", "دفتر"],
    emoji: "📚",
  },
  {
    root: "آب",
    answer: "آبیاری",
    options: ["آبیاری", "آفتاب", "آشپز", "آواز"],
    emoji: "💧",
  },
  {
    root: "گل",
    answer: "گلستان",
    options: ["گلستان", "درخت", "چمن", "باغچه"],
    emoji: "🌷",
  },
  {
    root: "دانش",
    answer: "دانشمند",
    options: ["دانشمند", "معلم", "مدرسه", "کلاس"],
    emoji: "🧑‍🔬",
  },
  {
    root: "ورزش",
    answer: "ورزشگاه",
    options: ["ورزشگاه", "بازی", "دویدن", "توپ"],
    emoji: "🏟️",
  },
  {
    root: "دوست",
    answer: "دوستی",
    options: ["دوستی", "رفیق", "همراه", "آشنا"],
    emoji: "🤝",
  },
  {
    root: "مهر",
    answer: "مهربانی",
    options: ["مهربانی", "دلسوز", "بخشنده", "خوش‌اخلاق"],
    emoji: "💗",
  },
  {
    root: "هنر",
    answer: "هنرمند",
    options: ["هنرمند", "نقاشی", "رنگ", "بوم"],
    emoji: "🎨",
  },
  {
    root: "سفر",
    answer: "مسافر",
    options: ["مسافر", "هتل", "چمدان", "قطار"],
    emoji: "🧳",
  },
  {
    root: "خواب",
    answer: "خواب‌آلود",
    options: ["خواب‌آلود", "تخت", "بالش", "شب"],
    emoji: "😴",
  },
  {
    root: "شاد",
    answer: "شادی",
    options: ["شادی", "خنده", "لبخند", "خوشحال"],
    emoji: "😄",
  },
  {
    root: "پیروز",
    answer: "پیروزی",
    options: ["پیروزی", "برنده", "موفق", "قهرمان"],
    emoji: "🏆",
  },
  {
    root: "کار",
    answer: "کارگر",
    options: ["کارگر", "شغل", "تلاش", "زحمت"],
    emoji: "👷",
  },
  {
    root: "ماهی",
    answer: "ماهیگیر",
    options: ["ماهیگیر", "دریا", "قایق", "تور"],
    emoji: "🎣",
  },
  {
    root: "جنگل",
    answer: "جنگلبان",
    options: ["جنگلبان", "درخت", "حیوان", "سبزه"],
    emoji: "🌲",
  },
];

export type G3VerbItem = {
  sentence: string;
  verb: string;
  emoji: string;
};

export const G3_VERB_ITEMS: G3VerbItem[] = [
  { sentence: "سارا داستان قشنگی خواند.", verb: "خواند", emoji: "📖" },
  { sentence: "کشاورز دانه‌ها را کاشت.", verb: "کاشت", emoji: "🌱" },
  { sentence: "مادرم غذای خوشمزه پخت.", verb: "پخت", emoji: "🍲" },
  { sentence: "علی دیروز به کتابخانه رفت.", verb: "رفت", emoji: "📚" },
  { sentence: "زهرا نامه‌ای به دوستش نوشت.", verb: "نوشت", emoji: "✉️" },
  { sentence: "بچه‌ها در حیاط بازی کردند.", verb: "کردند", emoji: "⚽" },
  { sentence: "مریم پرنده‌ی زیبایی را دید.", verb: "دید", emoji: "🐦" },
  { sentence: "ما صدای زنگ را شنیدیم.", verb: "شنیدیم", emoji: "🔔" },
  { sentence: "کودک با دیدن عروسک خندید.", verb: "خندید", emoji: "🧸" },
  { sentence: "پرنده در آسمان پرید.", verb: "پرید", emoji: "🕊️" },
  { sentence: "رضا به دوستش کمک کرد.", verb: "کرد", emoji: "🤝" },
  { sentence: "خورشید در آسمان می‌درخشید.", verb: "می‌درخشید", emoji: "☀️" },
  { sentence: "باد شدیدی وزید.", verb: "وزید", emoji: "🍃" },
  { sentence: "ماهی در آب شنا کرد.", verb: "شنا کرد", emoji: "🐟" },
];

export type G3Tense = "گذشته" | "حال" | "آینده";

export const G3_TENSE_ITEMS: { sentence: string; answer: G3Tense; emoji: string }[] = [
  { sentence: "دیروز به خانه‌ی مادربزرگ رفتیم.", answer: "گذشته", emoji: "👵" },
  { sentence: "الان درس فارسی می‌خوانم.", answer: "حال", emoji: "📖" },
  { sentence: "فردا با دوستانم به پارک خواهم رفت.", answer: "آینده", emoji: "🌳" },
  { sentence: "هفته‌ی پیش باران شدیدی بارید.", answer: "گذشته", emoji: "🌧️" },
  { sentence: "هر روز صبح زود بیدار می‌شوم.", answer: "حال", emoji: "⏰" },
  { sentence: "سال آینده به کلاس چهارم می‌روم.", answer: "آینده", emoji: "🏫" },
  { sentence: "کتاب داستان را دیشب تمام کردم.", answer: "گذشته", emoji: "📚" },
  { sentence: "مادرم در حال آشپزی است.", answer: "حال", emoji: "🍳" },
  { sentence: "بعد از تعطیلات به مسافرت خواهیم رفت.", answer: "آینده", emoji: "🧳" },
  { sentence: "زنگ مدرسه چند دقیقه پیش خورد.", answer: "گذشته", emoji: "🔔" },
  { sentence: "بچه‌ها در حیاط بازی می‌کنند.", answer: "حال", emoji: "⚽" },
  { sentence: "معلم فردا امتحان می‌گیرد.", answer: "آینده", emoji: "📝" },
];

export type G3Punct = "." | "؟" | "!";

export const G3_PUNCT_ITEMS: { sentence: string; answer: G3Punct }[] = [
  { sentence: "دانش‌آموزان به مدرسه رفتند", answer: "." },
  { sentence: "نام تو چیست", answer: "؟" },
  { sentence: "چه گل زیبایی", answer: "!" },
  { sentence: "مادرم برای ما آشپزی کرد", answer: "." },
  { sentence: "دیروز به کجا رفتی", answer: "؟" },
  { sentence: "آفرین، چه کار قشنگی", answer: "!" },
  { sentence: "خورشید امروز صبح طلوع کرد", answer: "." },
  { sentence: "چند تا سیب در سبد است", answer: "؟" },
  { sentence: "وای، چقدر باران شدید است", answer: "!" },
  { sentence: "کتابخانه‌ی مدرسه پر از کتاب است", answer: "." },
  { sentence: "آیا تکالیفت را انجام دادی", answer: "؟" },
  { sentence: "چه هوای قشنگی", answer: "!" },
];

export const G3_PLURAL_PAIRS: { singular: string; plural: string; emoji: string }[] = [
  { singular: "کتاب", plural: "کتاب‌ها", emoji: "📚" },
  { singular: "دختر", plural: "دخترها", emoji: "👧" },
  { singular: "خانه", plural: "خانه‌ها", emoji: "🏠" },
  { singular: "گل", plural: "گل‌ها", emoji: "🌸" },
  { singular: "درخت", plural: "درختان", emoji: "🌳" },
  { singular: "شاعر", plural: "شاعران", emoji: "🖋️" },
  { singular: "کشاورز", plural: "کشاورزان", emoji: "🧑‍🌾" },
  { singular: "نویسنده", plural: "نویسندگان", emoji: "✍️" },
  { singular: "پرنده", plural: "پرندگان", emoji: "🐦" },
  { singular: "کودک", plural: "کودکان", emoji: "🧒" },
  { singular: "دوست", plural: "دوستان", emoji: "🤝" },
  { singular: "مرد", plural: "مردان", emoji: "👨" },
  { singular: "دانشمند", plural: "دانشمندان", emoji: "🧑‍🔬" },
  { singular: "هنرمند", plural: "هنرمندان", emoji: "🎨" },
];

export type G3ReadingItem = {
  passage: string;
  question: string;
  answer: string;
  options: string[];
  emoji: string;
};

export const G3_READING_ITEMS: G3ReadingItem[] = [
  {
    passage:
      "زنبورها از گل‌ها شهد جمع می‌کنند و از آن عسل خوشمزه می‌سازند. آن‌ها با هم در کندو زندگی می‌کنند و هر کدام کاری دارند.",
    question: "زنبورها از گل‌ها چه می‌سازند؟",
    answer: "عسل",
    options: ["عسل", "برف", "نان", "کاغذ"],
    emoji: "🐝",
  },
  {
    passage:
      "علی هر روز صبح زود بیدار می‌شد، صبحانه می‌خورد و با کیفش به مدرسه می‌رفت. او عاشق درس ریاضی بود و همیشه اولین نفر به سوال‌های معلم جواب می‌داد.",
    question: "علی بیشتر کدام درس را دوست داشت؟",
    answer: "ریاضی",
    options: ["ریاضی", "فارسی", "ورزش", "علوم"],
    emoji: "🧮",
  },
  {
    passage:
      "درخت سیبِ حیاط مدرسه در بهار پر از شکوفه شد. بچه‌ها هر روز به آن آب می‌دادند. تابستان که رسید، سیب‌های سرخ روی شاخه‌ها نشستند و بچه‌ها سیب‌ها را چیدند و بین همه تقسیم کردند.",
    question: "بچه‌ها سیب‌ها را چه کردند؟",
    answer: "بین همه تقسیم کردند",
    options: ["بین همه تقسیم کردند", "به خانه بردند", "زیر درخت گذاشتند", "به بازار فروختند"],
    emoji: "🍎",
  },
  {
    passage:
      "کتابخانه‌ی مدرسه‌ی ما پر از کتاب‌های داستان و علمی است. زنگ تفریح که می‌شود، بچه‌ها به کتابخانه می‌روند. خانم کتابدار به ما کمک می‌کند کتاب مناسب پیدا کنیم. او می‌گوید هر کتاب یک دوست تازه است.",
    question: "خانم کتابدار چه می‌گوید؟",
    answer: "هر کتاب یک دوست تازه است",
    options: [
      "هر کتاب یک دوست تازه است",
      "باید کتاب‌ها را پاره کنیم",
      "کتاب‌ها را نخوانیم",
      "کتابخانه تعطیل است",
    ],
    emoji: "📚",
  },
  {
    passage:
      "چند روز بود که باران نمی‌بارید و گل‌های حیاط پژمرده شده بودند. صبح امروز ابرها آمدند و باران شروع شد. بوی خاک خیس همه‌جا را پر کرد. سارا با خوشحالی گفت: حالا گل‌ها دوباره جان می‌گیرند!",
    question: "چرا گل‌ها پژمرده شده بودند؟",
    answer: "چون چند روز باران نباریده بود",
    options: [
      "چون چند روز باران نباریده بود",
      "چون هوا خیلی سرد بود",
      "چون در جای تاریک بودند",
      "چون باد شدیدی می‌آمد",
    ],
    emoji: "🌧️",
  },
  {
    passage:
      "به پدربزرگ گفتم: چرا این‌قدر کتاب می‌خوانی؟ خندید و گفت: هر کتاب پنجره‌ای به یک دنیای تازه است. من با هر کتاب به سفری می‌روم و چیزهای زیادی یاد می‌گیرم.",
    question: "پدربزرگ کتاب خواندن را به چه چیزی تشبیه کرد؟",
    answer: "پنجره‌ای به دنیای تازه",
    options: ["پنجره‌ای به دنیای تازه", "سفری به جنگل", "کلید یک خانه", "آینه‌ای بزرگ"],
    emoji: "👴",
  },
  {
    passage:
      "بچه‌ها هر صبح قبل از شروع درس، در حیاط مدرسه ورزش می‌کنند. معلم ورزش می‌گوید: بدن سالم به ذهن سالم کمک می‌کند. بعد از ورزش، بچه‌ها با انرژی بیشتری سر کلاس می‌نشینند.",
    question: "معلم ورزش چه می‌گوید؟",
    answer: "بدن سالم به ذهن سالم کمک می‌کند",
    options: [
      "بدن سالم به ذهن سالم کمک می‌کند",
      "ورزش باعث خستگی می‌شود",
      "باید فقط در کلاس درس خواند",
      "حیاط مدرسه کوچک است",
    ],
    emoji: "🏃",
  },
  {
    passage:
      "زهرا دید مادرش در آشپزخانه خسته است. رفت و به او کمک کرد تا غذا آماده شود. مادر لبخند زد و گفت: وقتی همه با هم کار می‌کنیم، کارها سریع‌تر و شیرین‌تر می‌شوند.",
    question: "مادر چه گفت؟",
    answer: "وقتی همه با هم کار می‌کنیم، کارها سریع‌تر و شیرین‌تر می‌شوند",
    options: [
      "وقتی همه با هم کار می‌کنیم، کارها سریع‌تر و شیرین‌تر می‌شوند",
      "آشپزی کار سختی نیست",
      "زهرا نباید در آشپزخانه بیاید",
      "غذا امروز آماده نمی‌شود",
    ],
    emoji: "🍲",
  },
];

export type G3FillItem = {
  template: string;
  answer: string;
  options: string[];
  emoji: string;
};

export const G3_SENTENCE_FILL_ITEMS: G3FillItem[] = [
  {
    template: "دانش‌آموزان در ___ مدرسه بازی کردند.",
    answer: "حیاط",
    options: ["حیاط", "آسمان", "کتاب", "کلاس"],
    emoji: "🏫",
  },
  {
    template: "پرنده روی ___ نشست.",
    answer: "شاخه",
    options: ["شاخه", "آب", "ماه", "دفتر"],
    emoji: "🐦",
  },
  {
    template: "ماهی در ___ شنا می‌کند.",
    answer: "دریا",
    options: ["دریا", "جنگل", "آسمان", "کتابخانه"],
    emoji: "🐟",
  },
  {
    template: "زنبور از گل‌ها ___ می‌سازد.",
    answer: "عسل",
    options: ["عسل", "نان", "پنیر", "کتان"],
    emoji: "🐝",
  },
  {
    template: "نویسنده داستان زیبایی را ___ .",
    answer: "نوشت",
    options: ["نوشت", "خورد", "پرید", "بارید"],
    emoji: "✍️",
  },
  {
    template: "برای دیدن ستاره‌ها به ___ نگاه کردیم.",
    answer: "آسمان",
    options: ["آسمان", "زمین", "اتاق", "کمد"],
    emoji: "⭐",
  },
  {
    template: "مادرم برای مهمان‌ها چای ___ .",
    answer: "آورد",
    options: ["آورد", "پرید", "خوابید", "شکست"],
    emoji: "🍵",
  },
  {
    template: "در فصل پاییز برگ درختان ___ می‌ریزد.",
    answer: "زرد",
    options: ["زرد", "شیرین", "بلند", "سریع"],
    emoji: "🍂",
  },
  {
    template: "کتابخانه‌ی مدرسه پر از ___ است.",
    answer: "کتاب",
    options: ["کتاب", "توپ", "درخت", "ماشین"],
    emoji: "📚",
  },
  {
    template: "بچه‌ها با ___ از روی رودخانه رد شدند.",
    answer: "قایق",
    options: ["قایق", "مداد", "چتر", "دفتر"],
    emoji: "🛶",
  },
  {
    template: "هر روز صبح خورشید از پشت کوه ___ می‌کند.",
    answer: "طلوع",
    options: ["طلوع", "غروب", "باران", "برف"],
    emoji: "🌅",
  },
  {
    template: "دانش‌آموز خوب تکالیفش را با دقت ___ می‌کند.",
    answer: "انجام",
    options: ["انجام", "فراموش", "بازی", "پاره"],
    emoji: "📝",
  },
];

export const G3_SENTENCE_TRAIN_BANK: { words: string[]; emoji: string }[] = [
  { words: ["مادربزرگ", "برای", "ما", "قصه", "گفت"], emoji: "👵" },
  { words: ["دانش‌آموزان", "در", "حیاط", "بازی", "کردند"], emoji: "⚽" },
  { words: ["پرنده", "روی", "شاخه", "آواز", "خواند"], emoji: "🐦" },
  { words: ["کشاورز", "دانه‌ها", "را", "در", "زمین", "کاشت"], emoji: "🌱" },
  { words: ["کتابخانه", "پر", "از", "کتاب", "است"], emoji: "📚" },
  { words: ["باران", "بهاری", "گل‌ها", "را", "شست"], emoji: "🌧️" },
  { words: ["من", "هر", "شب", "کتاب", "می‌خوانم"], emoji: "📖" },
  { words: ["زنبور", "از", "شهد", "گل‌ها", "عسل", "می‌سازد"], emoji: "🐝" },
  { words: ["مسافر", "پس", "از", "سفر", "به", "خانه", "رسید"], emoji: "🧳" },
  { words: ["دوستان", "وفادار", "کنار", "ما", "می‌مانند"], emoji: "🤝" },
];

export type G3RiddleItem = {
  question: string;
  answer: string;
  emoji: string;
};

export const G3_RIDDLE_ITEMS: G3RiddleItem[] = [
  {
    question: "من سفید و سردم، از آسمان می‌بارم و زمین را سفید می‌کنم. من چه هستم؟",
    answer: "برف",
    emoji: "❄️",
  },
  {
    question: "همیشه همراه تو هستم اما هیچ‌وقت به من نمی‌رسی. من چه هستم؟",
    answer: "سایه",
    emoji: "🌑",
  },
  {
    question: "شب‌ها در آسمان می‌درخشم و راه را نشان می‌دهم. من چه هستم؟",
    answer: "ستاره",
    emoji: "⭐",
  },
  {
    question: "در کتابخانه‌ها هستم و قصه‌ها و دانایی‌ها را در خود دارم. من چه هستم؟",
    answer: "کتاب",
    emoji: "📚",
  },
  {
    question: "در آسمان پرواز می‌کنم، آواز می‌خوانم و لانه می‌سازم. من چه هستم؟",
    answer: "پرنده",
    emoji: "🐦",
  },
  {
    question: "نوشته‌ها از من ساخته می‌شوند و با پاک‌کن پاک می‌شوم. من چه هستم؟",
    answer: "مداد",
    emoji: "✏️",
  },
  {
    question: "باران که می‌آید مرا باز می‌کنند تا خیس نشوی. من چه هستم؟",
    answer: "چتر",
    emoji: "☂️",
  },
  {
    question: "طعم شیرین دارم و زنبورها دوستم دارند. من چه هستم؟",
    answer: "عسل",
    emoji: "🍯",
  },
  {
    question: "هر روز صبح از شرق می‌آیم و نور می‌پاشم. من چه هستم؟",
    answer: "خورشید",
    emoji: "☀️",
  },
  {
    question: "پر از برگم، در تابستان سایه می‌دهم و در پاییز برگ‌هایم می‌ریزد. من چه هستم؟",
    answer: "درخت",
    emoji: "🌳",
  },
];

export type G3SpellingItem = {
  correct: string;
  wrong: string[];
  emoji: string;
};

export const G3_SPELLING_ITEMS: G3SpellingItem[] = [
  { correct: "مسابقه", wrong: ["مسابغه", "مساپقه", "مسابکه"], emoji: "🏁" },
  { correct: "استعداد", wrong: ["استعدات", "اسعداد", "استعضاد"], emoji: "🌟" },
  { correct: "پرواز", wrong: ["پرواذ", "پرواس", "پرواض"], emoji: "🛫" },
  { correct: "گزارش", wrong: ["گزارژ", "گضارش", "گزازش"], emoji: "📄" },
  { correct: "تصمیم", wrong: ["تصمین", "تسمیم", "تصمم"], emoji: "🤔" },
  { correct: "موضوع", wrong: ["موظوع", "موزوع", "موضوغ"], emoji: "📌" },
  { correct: "تشویق", wrong: ["تشویغ", "تشویک", "تشوغیق"], emoji: "👏" },
  { correct: "انتخاب", wrong: ["انتخواب", "انتخاض", "انتخاق"], emoji: "✅" },
  { correct: "حیاط", wrong: ["حیات", "هیاط", "حیاض"], emoji: "🏫" },
  { correct: "مسئول", wrong: ["مسعول", "مسئال", "مسئل"], emoji: "🧑‍💼" },
  { correct: "مخصوص", wrong: ["مخصوض", "مخصوس", "مخسوص"], emoji: "🎁" },
  { correct: "انضباط", wrong: ["انظباط", "انضباس", "انضباض"], emoji: "📏" },
];

export type G3HomophoneItem = {
  word: string;
  blanked: string;
  answer: string;
  options: string[];
  emoji: string;
};

export const G3_HOMOPHONE_ITEMS: G3HomophoneItem[] = [
  {
    word: "صبور",
    blanked: "...بور",
    answer: "صـ",
    options: ["صـ", "سـ", "ثـ", "شـ"],
    emoji: "🧘",
  },
  {
    word: "حکایت",
    blanked: "...کایت",
    answer: "حـ",
    options: ["حـ", "هـ", "خـ", "عـ"],
    emoji: "📖",
  },
  { word: "ذوق", blanked: "...وق", answer: "ذ", options: ["ذ", "ز", "ظ", "ض"], emoji: "🎨" },
  {
    word: "منظره",
    blanked: "من...ره",
    answer: "ظ",
    options: ["ظ", "ز", "ذ", "ض"],
    emoji: "🏞️",
  },
  {
    word: "عبارت",
    blanked: "...بارت",
    answer: "عـ",
    options: ["عـ", "ا", "غـ", "حـ"],
    emoji: "💬",
  },
  {
    word: "تشخیص",
    blanked: "ت...خیص",
    answer: "شـ",
    options: ["شـ", "سـ", "صـ", "ثـ"],
    emoji: "🔍",
  },
  {
    word: "اطمینان",
    blanked: "ا...مینان",
    answer: "ط",
    options: ["ط", "ت", "ظ", "ذ"],
    emoji: "🤝",
  },
  {
    word: "مخصوص",
    blanked: "مخ...وص",
    answer: "ص",
    options: ["ص", "س", "ث", "ض"],
    emoji: "🎁",
  },
  {
    word: "حاضر",
    blanked: "حا...ر",
    answer: "ض",
    options: ["ض", "ظ", "ذ", "ز"],
    emoji: "🙋",
  },
  {
    word: "اذیت",
    blanked: "ا...یت",
    answer: "ذ",
    options: ["ذ", "ز", "ض", "ظ"],
    emoji: "😣",
  },
  {
    word: "مدرسه",
    blanked: "مدر...ه",
    answer: "س",
    options: ["س", "ص", "ث", "ش"],
    emoji: "🏫",
  },
  {
    word: "کلاس",
    blanked: "کلا...",
    answer: "س",
    options: ["س", "ص", "ث", "ش"],
    emoji: "🪑",
  },
];

export const G3_WORD_BANK: { word: string; emoji: string }[] = [
  { word: "مدرسه", emoji: "🏫" },
  { word: "معلم", emoji: "🧑‍🏫" },
  { word: "کلاس", emoji: "🪑" },
  { word: "دفتر", emoji: "📒" },
  { word: "مداد", emoji: "✏️" },
  { word: "تخته", emoji: "📋" },
  { word: "حیاط", emoji: "🌳" },
  { word: "زنگ", emoji: "🔔" },
  { word: "درس", emoji: "📖" },
  { word: "کتاب", emoji: "📚" },
  { word: "داستان", emoji: "📖" },
  { word: "شعر", emoji: "🖋️" },
  { word: "جمله", emoji: "💬" },
  { word: "کلمه", emoji: "🔤" },
  { word: "نگارش", emoji: "✍️" },
  { word: "خورشید", emoji: "☀️" },
  { word: "ستاره", emoji: "⭐" },
  { word: "پرنده", emoji: "🐦" },
  { word: "درخت", emoji: "🌳" },
  { word: "باران", emoji: "🌧️" },
  { word: "بهار", emoji: "🌸" },
  { word: "تابستان", emoji: "☀️" },
  { word: "پاییز", emoji: "🍂" },
  { word: "زمستان", emoji: "❄️" },
  { word: "کتابخانه", emoji: "📚" },
  { word: "آزمایشگاه", emoji: "🧪" },
  { word: "ورزشگاه", emoji: "🏟️" },
  { word: "مهربانی", emoji: "💗" },
  { word: "دوستان", emoji: "🤝" },
  { word: "پرستو", emoji: "🐦" },
  { word: "شکوفه", emoji: "🌸" },
  { word: "قورباغه", emoji: "🐸" },
  { word: "چراغ", emoji: "💡" },
  { word: "پنجره", emoji: "🪟" },
  { word: "کلید", emoji: "🔑" },
  { word: "آینه", emoji: "🪞" },
  { word: "سفینه", emoji: "🚀" },
  { word: "ماهیگیر", emoji: "🎣" },
  { word: "جنگلبان", emoji: "🌲" },
  { word: "خوشحال", emoji: "😄" },
  { word: "پیروزی", emoji: "🏆" },
  { word: "تلاش", emoji: "💪" },
  { word: "امید", emoji: "🌈" },
];

export type G3PoemItem = {
  template: string;
  answer: string;
  options: string[];
  emoji: string;
};

export const G3_POEM_ITEMS: G3PoemItem[] = [
  {
    template: "ای نام تو بهترین سرآغاز / بی‌نام تو نامه کی کنم ___",
    answer: "باز",
    options: ["باز", "ساز", "راز", "ناز"],
    emoji: "📖",
  },
  {
    template: "توانا بود هر که ___ بود / ز دانش دل پیر برنا بود",
    answer: "دانا",
    options: ["دانا", "بینا", "شاد", "پارسا"],
    emoji: "🧠",
  },
  {
    template: "بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک ___",
    answer: "گوهرند",
    options: ["گوهرند", "پیکرند", "لشکرند", "کشورند"],
    emoji: "🤝",
  },
  {
    template: "درخت دوستی بنشان که کام دل به ___ آرد",
    answer: "بار",
    options: ["بار", "کار", "دار", "یار"],
    emoji: "🌳",
  },
  {
    template: "چو ایران نباشد تن من مباد / بدین بوم و بر زنده یک ___ مباد",
    answer: "تن",
    options: ["تن", "من", "دل", "سر"],
    emoji: "🇮🇷",
  },
  {
    template: "به نام خداوند جان و خرد / کزین برتر ___ برنگذرد",
    answer: "اندیشه",
    options: ["اندیشه", "اندازه", "شکوفه", "ستاره"],
    emoji: "✨",
  },
  {
    template: "زبان در دهان ای خردمند چیست / کلید در گنج صاحب ___",
    answer: "هنر",
    options: ["هنر", "خبر", "سفر", "نظر"],
    emoji: "🗝️",
  },
];

export type G3ProverbItem = {
  proverb: string;
  meaning: string;
  emoji: string;
};

export const G3_PROVERB_ITEMS: G3ProverbItem[] = [
  {
    proverb: "از تو حرکت، از خدا برکت",
    meaning: "تلاش کن تا نتیجه بگیری",
    emoji: "🏃",
  },
  {
    proverb: "قطره قطره جمع گردد، وانگهی دریا شود",
    meaning: "کارهای کوچک و پیوسته سرانجام بزرگ می‌شوند",
    emoji: "💧",
  },
  {
    proverb: "با یک گل بهار نمی‌شود",
    meaning: "یک نفر به تنهایی کافی نیست و همه باید همکاری کنند",
    emoji: "🌷",
  },
  {
    proverb: "خواستن توانستن است",
    meaning: "اگر با اراده بخواهی، می‌توانی",
    emoji: "💪",
  },
  {
    proverb: "نابرده رنج، گنج میسر نمی‌شود",
    meaning: "بدون تلاش موفقیت به دست نمی‌آید",
    emoji: "⛏️",
  },
  {
    proverb: "عقل سالم در بدن سالم است",
    meaning: "ورزش و سلامت بدن به خوب فکر کردن کمک می‌کند",
    emoji: "🏃‍♂️",
  },
  {
    proverb: "صبر تلخ است ولیکن برّ شیرین دارد",
    meaning: "صبر کردن سخت است اما نتیجه‌ی خوبی دارد",
    emoji: "⏳",
  },
  {
    proverb: "هر که بامش بیش، برفش بیشتر",
    meaning: "مسئولیت بیشتر، زحمت بیشتری هم دارد",
    emoji: "🏠",
  },
  {
    proverb: "دوست آن باشد که گیرد دست دوست",
    meaning: "دوست واقعی در سختی‌ها کنار تو می‌ماند",
    emoji: "🤝",
  },
  {
    proverb: "تا مرد سخن نگفته باشد، عیب و هنرش نهفته باشد",
    meaning: "با سخن گفتن بهتر می‌توانیم خوبی‌ها و بدی‌هایمان را بشناسیم",
    emoji: "💬",
  },
];

export const G3_RHYME_GROUPS: string[][] = [
  ["آفرین", "زمین", "چنین", "یقین"],
  ["دانش", "بینش", "کوشش", "پوشش"],
  ["باران", "بهاران", "یاران", "نگاران"],
  ["آسمان", "کهکشان", "بی‌کران", "جهان"],
  ["کتاب", "آفتاب", "گلاب", "حساب"],
  ["بهار", "نگار", "کنار", "چنار"],
  ["سفر", "خبر", "هنر", "نظر"],
  ["داستان", "بوستان", "دوستان", "باغبان"],
];
