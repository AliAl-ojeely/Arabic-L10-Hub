import { gamePath } from "../../seo/routes.js";
import { mobileArtworkQuery } from "../../services/catalog";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./CinematicHero.module.css";

const SLIDE_DURATION = 8000;


// يختار خلفية تناسب اتجاه الشاشة
function imageUrl(slide, portrait, failedMobile) {
  if (!slide) return "";
  if (portrait && slide.mobileBackground && !failedMobile[slide.folderName]) {
    return slide.mobileBackground;
  }
  return slide.backgroundImage;
}


// يفك ترميز الصورة قبل عرضها
function decodeImage(url) {
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  return image.decode();
}


// يعرض ألعاب الواجهة بالتتابع
export default function CinematicHero({ slides = [] }) {
  const heroRef = useRef(null);

  const [requestedIndex, setRequestedIndex] = useState(0);
  const [display, setDisplay] = useState({ index: 0, previous: null });
  const [failedMobile, setFailedMobile] = useState({});
  const [portrait, setPortrait] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(mobileArtworkQuery).matches,
  );
  const [showPoster, setShowPoster] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 681px) and (min-height: 551px)").matches,
  );
  const [paused, setPaused] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [pageHidden, setPageHidden] = useState(
    () => typeof document !== "undefined" && document.hidden,
  );
  const [inView, setInView] = useState(true);


  // يتابع تغيّر أبعاد الشاشة واتجاهها
  useEffect(() => {
    const mobileQuery = window.matchMedia(mobileArtworkQuery);
    const posterQuery = window.matchMedia("(min-width: 681px) and (min-height: 551px)");


    // يحدّث اتجاه الشاشة وظهور الغلاف
    const update = () => {
      setPortrait(mobileQuery.matches);
      setShowPoster(posterQuery.matches);
    };
    mobileQuery.addEventListener("change", update);
    posterQuery.addEventListener("change", update);
    return () => {
      mobileQuery.removeEventListener("change", update);
      posterQuery.removeEventListener("change", update);
    };
  }, []);


  // يتابع ظهور تبويب المتصفح
  useEffect(() => {
    // يحدّث حالة ظهور التبويب
    const update = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);


  // يرصد ظهور العرض في الشاشة
  useEffect(() => {
    if (!heroRef.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.05,
    });
    observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);


  // يجهّز الشريحة المطلوبة قبل التبديل
  useEffect(() => {
    if (!slides.length || requestedIndex === display.index) return;
    const slide = slides[requestedIndex];
    if (!slide) return;

    let cancelled = false;


    // يجهّز الشريحة ويعالج تعذّر تحميلها
    const prepare = async () => {
      const src = imageUrl(slide, portrait, failedMobile);
      try {
        await decodeImage(src);
      } catch {
        // A missing mobile crop must never prevent navigation.
        if (!portrait || !slide.mobileBackground || src === slide.backgroundImage) return;
        try {
          await decodeImage(slide.backgroundImage);
        } catch {
          return;
        }
        if (!cancelled) {
          setFailedMobile((old) => ({ ...old, [slide.folderName]: true }));
        }
      }
      if (!cancelled) {
        setDisplay((current) =>
          current.index === requestedIndex
            ? current
            : { index: requestedIndex, previous: current.index },
        );
      }
    };
    prepare();
    return () => {
      cancelled = true;
    };
  }, [requestedIndex, display.index, slides, portrait, failedMobile]);


  // يخفي الشريحة السابقة بعد الانتقال
  useEffect(() => {
    if (display.previous === null) return;
    const timer = window.setTimeout(() => {
      setDisplay((current) => ({ ...current, previous: null }));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [display.index, display.previous]);


  // يجدول الانتقال التلقائي بين الألعاب
  useEffect(() => {
    if (paused || pageHidden || !inView || slides.length < 2 || requestedIndex !== display.index)
      return;
    const timer = window.setTimeout(() => {
      setRequestedIndex((current) => (current + 1) % slides.length);
    }, SLIDE_DURATION);
    return () => window.clearTimeout(timer);
  }, [display.index, requestedIndex, paused, pageHidden, inView, slides.length]);


  // يحمّل خلفية اللعبة التالية مسبقًا
  useEffect(() => {
    if (slides.length < 2 || pageHidden || !inView) return;
    const timer = window.setTimeout(() => {
      const next = slides[(display.index + 1) % slides.length];
      if (next) {
        const image = new Image();
        image.decoding = "async";
        image.src = imageUrl(next, portrait, failedMobile);
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [display.index, slides, portrait, pageHidden, inView, failedMobile]);


  // ينتقل بين شرائح الألعاب
  const change = (direction) => {
    if (slides.length < 2) return;
    setRequestedIndex((current) => (current + direction + slides.length) % slides.length);
  };

  const active = slides[display.index];
  const previous = display.previous === null ? null : slides[display.previous];
  const activeSrc = imageUrl(active, portrait, failedMobile);
  const previousSrc = imageUrl(previous, portrait, failedMobile);
  const playing = !paused && !pageHidden && inView && requestedIndex === display.index;

  if (!active) {
    return (
      <section ref={heroRef} className={`${styles.hero} ${styles.emptyHero}`} dir="rtl">
        <div className={styles.inner}>
          <div className={styles.content}>
            <h1>ألعابك… الآن بالعربية</h1>
            <p>تصفّح التعريبات العربية واكتشف لعبتك التالية.</p>
            <Link to="/translations/" className={styles.primaryButton}>
              تصفّح مكتبة التعريبات
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={heroRef}
      className={styles.hero}
      dir="rtl"
      aria-label="عرض الألعاب المتوفرة باللغة العربية"
      aria-roledescription="عرض شرائح"
    >
      {previous && (
        <img className={styles.previousBackground} src={previousSrc} alt="" aria-hidden="true" />
      )}
      <img
        key={`${active.folderName}-${activeSrc}`}
        className={styles.currentBackground}
        src={activeSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        fetchPriority={display.index === 0 ? "high" : "auto"}
        onError={() => {
          if (portrait && active.mobileBackground && activeSrc !== active.backgroundImage) {
            setFailedMobile((old) => ({ ...old, [active.folderName]: true }));
          }
        }}
      />
      <div className={styles.overlay} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.content}>
          <h1 className={`${styles.headline} cursor-title`}>ألعابك… الآن بالعربية</h1>
          <div className={styles.gameDetails} key={active.folderName}>
            <h2 className={styles.gameTitle}>
              <bdi dir="ltr">{active.title}</bdi>
            </h2>
            <p className={styles.gameDescription}>{active.description}</p>
          </div>
          <div className={styles.actions}>
            <Link to={gamePath(active.folderName)} className={styles.primaryButton}>
              استعراض تعريب اللعبة <span aria-hidden="true">←</span>
            </Link>
            <Link to="/translations/" className={styles.secondaryButton}>
              جميع التعريبات
            </Link>
          </div>
        </div>

        {showPoster && (
          <Link
            to={gamePath(active.folderName)}
            className={styles.posterLink}
            aria-label={`الانتقال إلى تعريب ${active.title}`}
          >
            <img
              src={active.coverImage}
              alt={`غلاف ${active.title}`}
              className={styles.poster}
              fetchPriority="low"
              loading="lazy"
              decoding="async"
            />
          </Link>
        )}
      </div>

      <div className={styles.navigation}>
        <div className={styles.controls}>
          <button
            type="button"
            onClick={() => change(-1)}
            aria-label="اللعبة السابقة"
            title="السابق"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => change(1)}
            aria-label="اللعبة التالية"
            title="التالي"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "تشغيل التنقّل التلقائي" : "إيقاف التنقّل التلقائي"}
            aria-pressed={paused}
            title={paused ? "تشغيل تلقائي" : "إيقاف مؤقت"}
          >
            {paused ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="m8 5 11 7-11 7V5Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="7" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            )}
          </button>
        </div>
        <div className={styles.progressPanel}>
          <span
            className={styles.counter}
            aria-label={`اللعبة ${display.index + 1} من ${slides.length}`}
          >
            <b>{String(display.index + 1).padStart(2, "0")}</b>
            <span aria-hidden="true">/</span>
            {String(slides.length).padStart(2, "0")}
          </span>
          <div className={styles.progressTrack} aria-hidden="true">
            <span
              key={active.folderName}
              className={styles.progressFill}
              style={{
                animationDuration: `${SLIDE_DURATION}ms`,
                animationPlayState: playing ? "running" : "paused",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
