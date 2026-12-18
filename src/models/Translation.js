export default class Translation {
  constructor({
    id,
    folderName,
    title,
    description,
    releaseYear = "غير محدد",
    translator = "علي العجيلي",
    appVersion = "غير محدد",
    installationSteps = [],
    coverImage,
    backgroundImage = null,
    screenshots = [],
    technologies = [],
    downloadFile = "patch.zip",
    downloadUrl = null,
    nexusModsUrl = null,
    trailerUrl = null,
    linuxDownload = null,
    addedDate,
    isUnique = false,
  }) {
    this.id = id;
    this.folderName = folderName;
    this.title = title;
    this.description = description;
    this.releaseYear = releaseYear;
    this.translator = translator;
    this.appVersion = appVersion;
    this.installationSteps = installationSteps;
    this.technologies = technologies;
    this.addedDate = addedDate;
    this.nexusModsUrl = nexusModsUrl;
    this.linuxDownload = linuxDownload;
    this.isUnique = Boolean(isUnique);

    this.trailerUrl =
      typeof trailerUrl === "string" ? trailerUrl.trim() || null : null;

    const baseUrl = import.meta.env.BASE_URL;
    const basePath = `${baseUrl}games/${folderName}`;

    this.coverImage = `${basePath}/${coverImage}`;

    this.backgroundImage = backgroundImage
      ? `${baseUrl}background/${encodeURIComponent(backgroundImage)}`
      : null;

    this.screenshots = screenshots.map((img) => `${basePath}/${img}`);

    this.downloadUrl = downloadUrl || `${basePath}/${downloadFile}`;
  }
}
