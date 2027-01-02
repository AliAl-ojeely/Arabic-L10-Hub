import { isMediaFire } from "../../services/mediafire";
import { Link } from "react-router-dom";
import { byAddition } from "../../services/catalog";
import { translators, translatorPath } from "../../services/translators";
import { useDownloads } from "../../services/downloads";
import { gamePath, slugify } from "../../seo/routes";
import styles from "./Translators.module.css";

const works = new Map(translators.map(({ id }) => [id, []]));
for (const game of byAddition) works.get(game.translatorId).push(game);


// يعرض هوية المعرّب مع أغلفة أعماله
function Portfolio({ person, expanded, downloads }) {
  const games = works.get(person.id);
  const counts = games.map((game) => downloads[slugify(game.folderName)]).filter(Number.isFinite);
  const label = games.every((game) => isMediaFire(game.downloadUrl)) ? "تحميلات" : "التحميلات";
  const total = counts.reduce((sum, count) => sum + count, 0);
  const image = person.avatar ? import.meta.env.BASE_URL + person.avatar : null;

  return (
    <article className={styles.profile}>
      <div className={styles.identity}>
        <div className={styles.avatar} aria-hidden="true">
          {image ? <img src={image} alt="" /> : person.name[0]}
        </div>
        <div>
          {expanded ? <h1>{person.name}</h1> : <h2><Link to={translatorPath(person.id)}>{person.name}</Link></h2>}
          <div className={styles.stats}>
            {person.role && <span>{person.role}</span>}
            <span>التعريبات <b>{games.length}</b></span>
            {counts.length > 0 && (
              <span>{counts.length === games.length ? label : "التحميلات المسجّلة"} <b>{total.toLocaleString("en-US")}</b></span>
            )}
          </div>
        </div>
      </div>
      {person.bio && <p>{person.bio}</p>}
      <div className={styles.links}>
        {!expanded && <Link to={translatorPath(person.id)}>عرض جميع الأعمال ←</Link>}
        {Object.entries(person.links ?? {}).map(([label, url]) => (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
        ))}
        {person.supportUrl && <a href={person.supportUrl}>دعم المُعرّب ↗</a>}
      </div>
      <div className={styles.games}>
        {(expanded ? games : games.slice(0, 4)).map((game) => (
          <Link key={game.folderName} to={gamePath(game.folderName)}>
            <span className={styles.cover}>
              <img loading="lazy" src={game.coverImage} alt="" />
            </span>
            <bdi dir="ltr">{game.title}</bdi>
          </Link>
        ))}
      </div>
    </article>
  );
}


// يعرض الدليل أو الملف الشخصي
export default function Translators({ person }) {
  const downloads = useDownloads();
  return (
    <div className={styles.page} dir="rtl">
      <header className="page-intro">
        {person ? <Link to="/translators/">→ جميع المُعرّبين</Link> : <h1>المُعرّبون</h1>}
      </header>
      {(person ? [person] : translators).map((entry) => (
        <Portfolio key={entry.id} person={entry} expanded={Boolean(person)} downloads={downloads} />
      ))}
    </div>
  );
}
