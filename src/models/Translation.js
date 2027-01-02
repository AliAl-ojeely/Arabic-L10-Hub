import images from "virtual:game-images";

export default class Translation {
  // يجهّز بيانات اللعبة وروابط ملفاتها
  constructor({
    translationVersion,
    folderName,
    title,
    description,
    releaseYear = "غير محدد",
    translator,
    translatorId,
    sourceUrl,
    mirrorUrl,
    downloadLabel,
    mirrorLabel,
    appVersion = "غير محدد",
    installationSteps = [],
    coverImage,
    backgroundImage = null,
    screenshots = [],
    downloadFile = "patch.zip",
    downloadUrl = null,
    nexusModsUrl = null,
    trailerUrl = null,
    linuxDownload = null,
    addedDate,
    isUnique = false,
  }) {
    this.translationVersion = translationVersion?.trim() || "1.0.0";
    this.folderName = folderName;
    this.title = title;
    this.description = description;
    this.releaseYear = releaseYear;
    this.translator = translator;
    this.translatorId = translatorId;
    this.sourceUrl = sourceUrl;
    this.mirrorUrl = mirrorUrl;
    this.downloadLabel = downloadLabel;
    this.mirrorLabel = mirrorLabel;
    this.appVersion = appVersion;
    this.installationSteps = installationSteps;
    this.addedDate = addedDate;
    this.nexusModsUrl = nexusModsUrl;
    this.linuxDownload = linuxDownload;
    this.isUnique = Boolean(isUnique);

    this.trailerUrl = typeof trailerUrl === "string" ? trailerUrl.trim() || null : null;

    const baseUrl = import.meta.env.BASE_URL;
    const basePath = `${baseUrl}games/${folderName}`;

    this.coverImage = `${basePath}/${coverImage}`;

    this.screenshots = screenshots.map((img) => `${basePath}/${img}`);

    const artwork = backgroundImage && encodeURIComponent(backgroundImage);
    this.backgroundImage = artwork
      ? `${baseUrl}background/${artwork}`
      : this.screenshots[0] || this.coverImage;
    this.mobileBackground = import.meta.env.MOBILE_BACKGROUNDS.includes(backgroundImage)
      ? `${baseUrl}background/mobile/${artwork}`
      : null;

    this.variants = images[folderName];
    this.downloadUrl = downloadUrl || `${basePath}/${downloadFile}`;
  }
}
