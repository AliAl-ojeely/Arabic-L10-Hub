// Search aliases only. Display titles and URL slugs stay unchanged.
const aliases = {
  "Partisans 1941": "بارتيزانز بارتيزانس",
  "Hollow Knight Silksong": "هولو نايت سيلك سونغ سيلكسونج سيلكسونغ بحر الأحزان",
  "Gothic 1 Remake": "غوثيك جوثيك غوتيك ريميك",
  "SpongeBob SquarePants Titans of the Tide": "سبونج بوب سبونجبوب سكوير بانتس",
  "The Mound - Omen of Cthulhu": "ذا ماوند كثولو",
  "Eriksholm - The Stolen Dream": "إريكشولم إريكسهولم الحلم المسروق",
  "This Bed We Made": "ذيس بيد وي ميد",
  "The Relic First Guardian": "ذا ريليك فيرست غارديان",
  "Beast of Reincarnation": "بيست أوف ريينكارنيشن",
  "Lost & Found - A This Bed We Made Story": "لوست أند فاوند المفقودات",
  "Grounded 2": "جراوندد غراوندد قراوندد",
  "Men of War": "مين أوف وور رجال الحرب",
  "Jagged Alliance 3": "جاغد ألاينس جاجد أليانس",
  "Cursed Mountain": "كيرسد ماونتن الجبل الملعون",
  "Help Will Come Tomorrow": "هيلب ويل كام تومورو",
  "Kill The Shadow": "كيل ذا شادو",
  "Stella of The End": "ستيلا أوف ذا إند",
  "All Quiet in the Trenches": "أول كوايت إن ذا ترينشز الخنادق",
  Banished: "بانيشد بانشد",
  "Phoenix Wright Ace Attorney Trilogy": "فينيكس رايت إيس أتورني ايس اتورني المحامي البارع ثلاثية",
  "Have a Nice Death": "هاف أ نايس ديث",
  "Laika Aged Through Blood": "لايكا",
  "Enderal Forgotten Stories": "إندرال إنديرال قصص منسية",
  "Ghost Trick Phantom Detective": "غوست تريك جوست تريك",
  "Danganronpa Trigger Happy Havoc": "دانغانرونبا دانجانرونبا دانغنرونبا",
  "Chrono Ark": "كرونو آرك",
  "The Necromancer's Tale": "حكاية مستحضر الأرواح نيكرومانسر",
  "Danganronpa 2 Goodbye Despair": "دانغانرونبا دانجانرونبا دانغنرونبا الوداع لليأس",
  "Ace Attorney Investigations Collection": "إيس أتورني تحقيقات المحامي البارع مايلز إدجوورث",
  "Homura Hime": "هومورا هيمي",
  "Battle Brothers": "باتل براذرز إخوة المعركة",
  "The Great Ace Attorney Chronicles": "ذا غريت إيس أتورني المحامي العظيم",
  "Desperados III": "ديسبيرادوس ديسبرادوس 3",
  "Guacamelee Super Turbo Championship Edition": "غواكاميلي جواكاميلي قواكاميلي سوبر تيربو",
  "Guacamelee 2": "غواكاميلي جواكاميلي قواكاميلي",
  "Shadowrun Dragonfall - Director's Cut": "شادوران شادو رن دراغون فول",
  "Escape From Ever After": "إسكيب فروم إيفر أفتر الهروب",
  "Blasphemous": "بلاسفاموس بلاسفيموس بلاسفيمس بلاسفموس",
};


// يوحّد كتابة الحروف والأرقام للبحث
function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}


// يجهّز فهرس البحث للألعاب
export function indexLibrary(games) {
  return games.map((game) => {
    const title = normalize(game.title);
    const fields = [
      title,
      normalize(game.folderName),
      normalize(aliases[game.folderName] || ""),
      normalize(game.translator || ""),
    ];
    const numbers = new Set([...fields.join(" ").matchAll(/\d+/g)].map((match) => match[0]));
    numbers.add(String(game.releaseYear));
    return { game, numbers, fields: fields.map((field) => field.replaceAll(" ", "")) };
  });
}


// يطابق كلمات البحث وشرط التميّز
export function searchLibrary(index, input, featuredOnly = false) {
  const query = normalize(input);
  const terms = query.split(" ").filter(Boolean);
  if (!terms.length && input.trim()) return [];
  return index
    .filter(({ game, fields, numbers }) => {
      if (featuredOnly && !game.isUnique) return false;
      return terms.every((term) =>
        /^\d+$/.test(term) ? numbers.has(term) : fields.some((field) => field.includes(term)),
      );
    })
    .map(({ game }) => game);
}

const titles = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
  ignorePunctuation: true,
});

const orders = {
  // يرتّب حسب أحدث إضافة
  newest: (a, b) => Date.parse(b.addedDate) - Date.parse(a.addedDate),


  // يرتّب حسب أقدم إضافة
  oldest: (a, b) => Date.parse(a.addedDate) - Date.parse(b.addedDate),


  // يرتّب الأسماء تصاعديًا
  az: (a, b) => titles.compare(a.title, b.title),


  // يرتّب الأسماء تنازليًا
  za: (a, b) => titles.compare(b.title, a.title),


  // يقدّم أحدث الإصدارات
  latestYear: (a, b) => Number(b.releaseYear) - Number(a.releaseYear),


  // يقدّم أقدم الإصدارات
  earliestYear: (a, b) => Number(a.releaseYear) - Number(b.releaseYear),
};


// يرتّب نسخة من نتائج البحث
export function sortLibrary(games, order, getDownloads) {
  if (order === "mostDownloaded" || order === "leastDownloaded") {
    const direction = order === "mostDownloaded" ? -1 : 1;
    // يُبقي الألعاب التي لم تصل إحصائياتها في آخر القائمة
    return [...games].sort((a, b) => {
      const left = getDownloads(a);
      const right = getDownloads(b);
      if (left == null || right == null) return Number(left == null) - Number(right == null);
      return direction * (left - right);
    });
  }

  return [...games].sort(orders[order]);
}
