export const translators = [
  {
    id: "ali-al-ojeely",
    name: "علي العجيلي",
    avatar: "brand/arabic-l10-mark.webp",
    role: "مؤسس المنصة",
    bio: "مطوّر برمجيات ومُعرّب ألعاب، أعمل على استخراج نصوص الألعاب وترجمتها وضبط عرض العربية داخل اللعبة.",
    links: {
      Reddit: "https://www.reddit.com/user/Mrdarkghosty",
      "Nexus Mods": "https://next.nexusmods.com/profile/AliAlOjeely",
      Discord: "https://discord.gg/THPYXggyz",
    },
  },
  {
    id: "mu3tazvania",
    name: "Mu3tazvania",
    avatar: "brand/Mu3tazvania.webp",
    role: "مُعرّب ألعاب",
    bio: "أعمل على تعريب ألعاب تقمّص الأدوار والروايات التفاعلية، وأطوّر أدوات لمعالجة النصوص وتصميم الواجهات العربية بمساعدة الذكاء الاصطناعي.",
    links: { Reddit: "https://www.reddit.com/user/Dependent_Leopard_36/" },
    supportUrl: "https://ko-fi.com/U7U86D94J",
  },
  // أضف هنا بيانات المعرّب المعتمدة. الحقول الاختيارية تشمل avatar داخل public وsupportUrl وlinks.
];

export const translatorsById = new Map(translators.map((person) => [person.id, person]));


// يتحقق من معرّفات الصفحات وروابط الحسابات
for (const person of translators) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(person.id) || !person.name?.trim() ||
      translatorsById.size !== translators.length) {
    throw new Error("Invalid or duplicate translator: " + person.id);
  }
  for (const url of [...Object.values(person.links ?? {}), person.supportUrl].filter(Boolean)) {
    if (new URL(url).protocol !== "https:") throw new Error("Invalid profile link: " + url);
  }
}


// يبني رابط الملف الشخصي
export const translatorPath = (id) => "/translators/" + id + "/";
