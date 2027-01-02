import { isMediaFire } from "../../services/mediafire";
import { translators, translatorsById } from "../../services/translators";
import DeferredImage from "../../components/DeferredImage/DeferredImage";
import { detailBackground, firstRowSize, prefetchImage } from "../../services/images";
import { observeMotion } from "../../services/visibility";
import FeaturedAccents from "../../components/FeaturedAccents/FeaturedAccents";
import { gamePath, slugify } from "../../seo/routes.js";
import { useDownloads } from "../../services/downloads";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { byAddition as games } from "../../services/catalog";
import { indexLibrary, searchLibrary, sortLibrary } from "../../services/search.js";
import styles from "./Translations.module.css";

const dateFormatter = new Intl.DateTimeFormat("ar", {
  year: "numeric",
  month: "short",
  day: "numeric",
});


// ينسّق تاريخ الإضافة بالعربية
const formatDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return dateFormatter.format(date);
};

const sortLabels = {
  newest: "الأحدث إضافةً",
  oldest: "الأقدم إضافةً",
  mostDownloaded: "الأكثر تحميلًا",
  leastDownloaded: "الأقل تحميلًا",
  az: "الاسم A–Z",
  za: "الاسم Z–A",
  latestYear: "الأحدث إصدارًا",
  earliestYear: "الأقدم إصدارًا",
};


// يعرض خيارات الترتيب والتصفية
function LibraryFilters({ order, setOrder, featuredOnly, setFeaturedOnly, author, setAuthor }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);


  // يراقب النقر والتركيز خارج القائمة
  useEffect(() => {
    if (!open) return;
    container.current.querySelector("#library-filters").scrollIntoView({ block: "nearest" });


    // يغلق القائمة عند مغادرتها
    const dismiss = (event) => {
      if (!container.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);


  // يغلق القائمة ويعيد التركيز إلى زرها
  const close = () => {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  };

  return (
    <div
      ref={container}
      className={styles.filters}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.filterTrigger}
        data-active={author !== "" || featuredOnly || order !== "newest"}
        aria-expanded={open}
        aria-controls="library-filters"
        aria-label={`الترتيب والتصفية، ${sortLabels[order]}${featuredOnly ? "، المميزة فقط" : ""}`}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h4m4 0h10M3 17h10m4 0h4" />
          <circle cx="9" cy="7" r="2" />
          <circle cx="15" cy="17" r="2" />
        </svg>
        <span>{translatorsById.get(author)?.name || sortLabels[order]}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div className={styles.filterPanel} id="library-filters" hidden={!open}>
        <label className={styles.onlyFeatured}>
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(event) => setFeaturedOnly(event.target.checked)}
          />
          التعريبات المميزة فقط
        </label>
        {translators.length > 1 && (
          <select className={styles.author} aria-label="المُعرّب" value={author}
            onChange={(event) => setAuthor(event.target.value)}>
            <option value="">جميع المُعرّبين</option>
            {translators.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        )}
        <div className={styles.orderOptions} role="group" aria-label="ترتيب الألعاب">
          {Object.entries(sortLabels).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === order}
              onClick={() => {
                setOrder(value);
                close();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          className={styles.reset}
          type="button"
          onClick={() => {
            setOrder("newest");
            setFeaturedOnly(false);
            setAuthor("");
            close();
          }}
        >
          إعادة ضبط الترتيب والتصفية
        </button>
      </div>
    </div>
  );
}

const index = indexLibrary(games);
const newest = new Set(games.slice(0, 3));
const views = new Map();


// يحفظ حالة المكتبة وموضع التمرير
function rememberView(key, view) {
  views.set(key, view);
  if (views.size > 50) views.delete(views.keys().next().value);
  try {
    sessionStorage.setItem("lastLibraryView", JSON.stringify({ key, view }));
  } catch {
    /* In-memory navigation still works without storage. */
  }
}


// يستعيد حالة المكتبة من الجلسة
function readView({ key, state }) {
  const previous = views.get(key) ?? views.get(state?.libraryKey);
  if (previous) return previous;
  try {
    const saved = JSON.parse(sessionStorage.getItem("lastLibraryView"));
    if (saved && (saved.key === key || saved.key === state?.libraryKey)) {
      const { searchQuery, featuredOnly, order, top } = saved.view;
      if (
        typeof searchQuery === "string" &&
        typeof featuredOnly === "boolean" &&
        Object.hasOwn(sortLabels, order) &&
        Number.isFinite(top)
      )
        return saved.view;
    }
  } catch {
    /* A new library visit starts with the default filters. */
  }
  return null;
}


// يعرض المكتبة ونتائج البحث
const Translations = () => {
  const downloads = useDownloads();
  const totalDownloads = useMemo(
    () => games.reduce((sum, game) => sum + (downloads[slugify(game.folderName)] ?? 0), 0),
    [downloads],
  );
  const location = useLocation();
  const [restored] = useState(() => readView(location));
  const input = useRef(null);
  const [searchQuery, setSearchQuery] = useState(restored?.searchQuery ?? "");
  const [featuredOnly, setFeaturedOnly] = useState(restored?.featuredOnly ?? false);
  const [author, setAuthor] = useState(translatorsById.has(restored?.author) ? restored.author : "");
  const [order, setOrder] = useState(restored?.order ?? "newest");
  const hoverTimer = useRef(null);
  const eagerCount = restored?.top > 0 ? 0 : firstRowSize();


  // يلغي التحميل عند المرور السريع أو مغادرة المكتبة
  const cancelHover = () => clearTimeout(hoverTimer.current);


  // يجهّز الخلفية عند توقّف مؤشر الفأرة فوق البطاقة
  const prepareGame = (event, game) => {
    cancelHover();
    if (event.pointerType !== "mouse") return;
    hoverTimer.current = setTimeout(() => prefetchImage(detailBackground(game)), 220);
  };


  // ينظّف المؤقت عند مغادرة الصفحة
  useEffect(() => cancelHover, []);


  // يستعيد موضع المكتبة قبل العرض
  useLayoutEffect(() => {
    window.scrollTo({ top: restored?.top ?? 0, behavior: "instant" });
  }, [restored]);


  // يسجّل موضع القارئ قبل فتح اللعبة
  const saveView = () =>
    rememberView(location.key, {
      searchQuery,
      featuredOnly,
      author,
      order,
      top: window.scrollY,
    });

  const filteredGames = useMemo(() => {
    const results = searchLibrary(index, searchQuery, featuredOnly);
    const matches = author ? results.filter((game) => game.translatorId === author) : results;
    if (order === "newest") return matches;
    return sortLibrary(matches, order, (game) => downloads[slugify(game.folderName)]);
  }, [searchQuery, featuredOnly, author, order, downloads]);
  const hasSearch = searchQuery.trim().length > 0;
  const filtering = hasSearch || featuredOnly || Boolean(author);
  const resultsBadge = (
    <div className={styles.resultsBadge} role="status">
      <span className={styles.resultsBadgeLabel}>
        {featuredOnly
          ? "التعريبات المميزة"
          : hasSearch
            ? "نتائج البحث"
            : "تعريبات متاحة"}
      </span>
      <strong className={styles.resultsBadgeNumber}>{filteredGames.length}</strong>
    </div>
  );


  // يمسح البحث ويعيد التركيز إلى الحقل
  const clearSearch = () => {
    setSearchQuery("");
    input.current?.focus();
  };

  return (
    <div className={styles.page} dir="rtl" data-restored-library={restored ? "" : undefined}>
      <header className={`page-intro ${styles.libraryIntro}`}>
        <div>
          <h1>مكتبة التعريبات</h1>
          <p>
            ابحث بالعربية أو الإنجليزية، ثم اختر لعبتك لمعرفة الإصدار المتوافق وطريقة تثبيت التعريب.
          </p>
        </div>
        <div className={styles.totalDownloads} title="يشمل تحميلات GitHub ونقرات روابط MediaFire من الموقع">
          {games.every((game) => downloads[slugify(game.folderName)] != null)
            ? "مجموع التحميلات"
            : "التحميلات المسجّلة"}
          <bdi dir="ltr">{totalDownloads.toLocaleString("en-US")}</bdi>
        </div>
        {resultsBadge}
      </header>

      <section className={styles.contentSection}>
        <div className={styles.contentInner}>
          <div className={styles.toolbar}>
            <div className={styles.searchArea}>
              <div className={styles.searchInputWrapper}>
                <svg
                  className={styles.searchIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  type="search"
                  ref={input}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") clearSearch();
                  }}
                  className={styles.searchInput}
                  dir={hasSearch ? "auto" : "rtl"}
                  placeholder="اسم اللعبة أو سنة الإصدار…"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="البحث في التعريبات"
                  autoComplete="off"
                />

                {hasSearch && (
                  <button
                    type="button"
                    className={styles.clearButton}
                    onClick={clearSearch}
                    aria-label="مسح البحث"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <LibraryFilters
              author={author}
              setAuthor={setAuthor}
              order={order}
              setOrder={setOrder}
              featuredOnly={featuredOnly}
              setFeaturedOnly={setFeaturedOnly}
            />

            {resultsBadge}
          </div>

          {filteredGames.length > 0 && (
            <div className={styles.gridContainer}>
              {filteredGames.map((game, position) => {
                const count = downloads[slugify(game.folderName)];
                const addedDate = formatDate(game.addedDate);

                return (
                  <Link
                    to={gamePath(game.folderName)}
                    state={{ libraryKey: location.key }}
                    ref={game.isUnique ? observeMotion : undefined}
                    onPointerEnter={(event) => prepareGame(event, game)}
                    onPointerLeave={cancelHover}
                    onClick={saveView}
                    key={game.folderName}
                    className={`${styles.gameCard} ${game.isUnique ? styles.uniqueCard : ""}`}
                  >
                    <div className={styles.posterContainer}>
                      <DeferredImage
                        src={game.coverImage}
                        alt={`غلاف لعبة ${game.title}`}
                        className={styles.posterImage}
                        eager={position < eagerCount}
                      />

                      <div className={styles.posterGradient} />

                      {game.isUnique && <FeaturedAccents />}

                      {!filtering && newest.has(game) && (
                        <span className={styles.newBadge}>جديد</span>
                      )}
                    </div>

                    <div className={styles.gameInfo}>
                      <h2 className={styles.gameTitle}>
                        <bdi dir="ltr">{game.title}</bdi>
                      </h2>

                      {game.translationVersion && (
                        <span className={styles.translationLabel}>
                          <bdi dir="ltr">{game.translationVersion}</bdi>
                          {count != null && (
                            <span className={styles.downloadCount} title={isMediaFire(game.downloadUrl) ? "نقرات التحميل" : "التحميلات"}>
                              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 3v12m-5-5 5 5 5-5M5 21h14" />
                              </svg>
                              <bdi dir="ltr">{count.toLocaleString("en-US")}</bdi>
                            </span>
                          )}
                        </span>
                      )}

                      <div className={styles.gameMeta}>
                        {addedDate && (
                          <span>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <rect x="3" y="4" width="18" height="18" rx="2" />
                              <path d="M16 2v4" />
                              <path d="M8 2v4" />
                              <path d="M3 10h18" />
                            </svg>

                            {addedDate}
                          </span>
                        )}

                        <span className={styles.viewDetails}>عرض التفاصيل</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {filteredGames.length === 0 && (
            <div className={styles.stateCard}>
              <div className={styles.stateIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>

              <h2>لم نعثر على نتائج مطابقة</h2>

              <p>
                {hasSearch && (
                  <>
                    بحثت عن «<bdi dir="auto">{searchQuery}</bdi>».{" "}
                  </>
                )}
                {featuredOnly
                  ? "جرّب البحث في جميع التعريبات."
                  : "جرّب جزءًا من اسم اللعبة أو سنة إصدارها."}
              </p>

              <button
                type="button"
                className={styles.stateButton}
                onClick={() => {
                  setFeaturedOnly(false);
                  setAuthor("");
                  clearSearch();
                }}
              >
                عرض جميع التعريبات
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Translations;
