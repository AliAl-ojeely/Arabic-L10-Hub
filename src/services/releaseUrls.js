export const repo = "AliAl-ojeely/Arabic-L10-Hub";
const prefix = "https://github.com/" + repo.toLowerCase() + "/releases/download/";


// يحدّد حزم المستودع المتاحة للإحصاءات
export function releaseUrls(game) {
  return [game.downloadUrl, game.linuxDownload, game.mirrorUrl]
    .filter((url) => url?.toLowerCase().startsWith(prefix));
}
