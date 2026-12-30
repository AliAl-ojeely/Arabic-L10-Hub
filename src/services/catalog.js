import Translation from "../models/Translation";
import { rawTranslations } from "./dataLoader";

export const mobileArtworkQuery = "(max-width: 680px) and (orientation: portrait)";

// The catalog ships in the bundle. Build its asset URLs only once.
export const catalog = rawTranslations.map((item) => new Translation(item));
export const byAddition = [...catalog].sort(
  (a, b) => Date.parse(b.addedDate) - Date.parse(a.addedDate),
);
