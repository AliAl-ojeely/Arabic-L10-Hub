import { translatorPath, translatorsById } from "../../services/translators";
import DeferredImage from "../../components/DeferredImage/DeferredImage";
import { isMediaFire } from "../../services/mediafire";
import { recordDownload, useDownloads } from "../../services/downloads";
import { detailBackground, galleryPreview, gamesBySlug, prefetchImage } from "../../services/images";
import { observeMotion, usePageVisible } from "../../services/visibility";
import FeaturedAccents from "../../components/FeaturedAccents/FeaturedAccents";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useParams } from "react-router-dom";
import styles from "./GameDetails.module.css";
import TrailerPlayer from "../../components/TrailerPlayer/TrailerPlayer";

const emptyGallery = [];
const MIN_SWIPE_DISTANCE = 50;


// يعرض تفاصيل التعريب وملفات التحميل
const GameDetails = () => {
  const { slug } = useParams();
  const downloads = useDownloads();

  const { state } = useLocation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const game = gamesBySlug.get(slug);
  const person = translatorsById.get(game?.translatorId);
  const screenshots = game?.screenshots ?? emptyGallery;
  const imageCount = screenshots.length;
  const visible = usePageVisible();


  // يجهّز الصورة الأصلية التالية عند فتح المعرض
  useEffect(() => {
    if (!isModalOpen || !visible || imageCount < 2) return;
    prefetchImage(screenshots[(currentIndex + 1) % imageCount]);
  }, [isModalOpen, visible, currentIndex, screenshots, imageCount]);


  // يفتح الصورة المحددة
  const openModal = (index) => {
    setCurrentIndex(index);
    setIsPlaying(false);
    setIsModalOpen(true);
  };


  // يغلق المعرض ويوقف العرض التلقائي
  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setIsPlaying(false);
    setTouchStart(null);
    setTouchEnd(null);
  }, []);


  // يعرض الصورة التالية
  const nextImage = useCallback(() => {
    if (imageCount === 0) {
      return;
    }

    setCurrentIndex((current) => (current >= imageCount - 1 ? 0 : current + 1));
  }, [imageCount]);


  // يعرض الصورة السابقة
  const prevImage = useCallback(() => {
    if (imageCount === 0) {
      return;
    }

    setCurrentIndex((current) => (current <= 0 ? imageCount - 1 : current - 1));
  }, [imageCount]);


  // يسجّل بداية السحب
  const onTouchStart = (event) => {
    setTouchEnd(null);
    setTouchStart(event.targetTouches[0].clientX);
  };


  // يتتبّع موضع الإصبع
  const onTouchMove = (event) => {
    setTouchEnd(event.targetTouches[0].clientX);
  };


  // يبدّل الصورة حسب اتجاه السحب
  const onTouchEnd = () => {
    if (touchStart === null || touchEnd === null) {
      return;
    }

    const distance = touchStart - touchEnd;

    if (distance > MIN_SWIPE_DISTANCE) {
      nextImage();
    } else if (distance < -MIN_SWIPE_DISTANCE) {
      prevImage();
    }

    setTouchStart(null);
    setTouchEnd(null);
  };


  // يمنع تمرير الخلفية أثناء عرض الصور
  useEffect(() => {
    if (!isModalOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isModalOpen]);


  // يجدول تبديل الصور تلقائيًا
  useEffect(() => {
    if (!visible || !isPlaying || !isModalOpen || imageCount <= 1) {
      return undefined;
    }

    const interval = setInterval(nextImage, 3000);

    return () => clearInterval(interval);
  }, [visible, isPlaying, isModalOpen, imageCount, nextImage]);


  // يربط اختصارات لوحة المفاتيح بالمعرض
  useEffect(() => {
    // يتحكم في المعرض بلوحة المفاتيح
    const handleKeyDown = (event) => {
      if (!isModalOpen) {
        return;
      }

      if (event.key === "ArrowLeft") {
        nextImage();
      }

      if (event.key === "ArrowRight") {
        prevImage();
      }

      if (event.key === "Escape") {
        closeModal();
      }

      if (event.key === " ") {
        event.preventDefault();

        if (imageCount > 1) {
          setIsPlaying((current) => !current);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, imageCount, nextImage, prevImage, closeModal]);

  if (!game) {
    return (
      <div className={styles.page} dir="rtl">
        <div className={styles.stateContainer}>
          <div className={styles.stateIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M9 9a3 3 0 1 1 5.2 2c-.9.8-2.2 1.4-2.2 3" />
              <path d="M12 17h.01" />
            </svg>
          </div>

          <h1>اللعبة غير موجودة</h1>

          <p>لم نتمكن من العثور على صفحة التعريب المطلوبة.</p>

          <Link to="/translations/" state={state} className={styles.retryButton}>
            العودة إلى التعريبات
          </Link>
        </div>
      </div>
    );
  }

  const {
    title,
    description,
    releaseYear,
    translator,
    appVersion,
    installationSteps = [],
    downloadUrl,
    nexusModsUrl,
    linuxDownload,
    coverImage,
  } = game;

  const heroBackground = detailBackground(game);

  return (
    <div className={styles.page} dir="rtl">
      <section
        className={styles.heroSection}
        style={{
          "--hero-image": heroBackground ? `url(${JSON.stringify(heroBackground)})` : "none",
        }}
      >
        <div className={styles.heroInner}>
          <div className={styles.topNavigation}>
            <Link to="/translations/" state={state} className={styles.backLink}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>

              <span>العودة إلى مكتبة التعريبات</span>
            </Link>
          </div>

          <div className={styles.heroGrid}>
            <div className={styles.posterColumn}>
              <div
                ref={game.isUnique ? observeMotion : undefined}
                className={`${styles.posterWrapper} ${game.isUnique ? styles.featuredPoster : ""}`}
              >
                <img
                  fetchPriority="high"
                  src={coverImage}
                  alt={`غلاف لعبة ${title}`}
                  className={styles.posterImage}
                />
                {game.isUnique && <FeaturedAccents />}
              </div>

              {imageCount > 0 && (
                <button
                  type="button"
                  className={styles.galleryShortcut}
                  onClick={() => openModal(0)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>

                  <span>صور من اللعبة بعد التعريب: {imageCount}</span>
                </button>
              )}
            </div>

            <div className={styles.heroContent}>
              <h1 className={styles.gameTitle}>
                <bdi dir="ltr">{title}</bdi>
              </h1>

              <p className={styles.description}>{description}</p>

              <div className={styles.metaGrid}>
                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21a8 8 0 0 0-16 0" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>

                  <div>
                    <span>المُعرّب</span>

                    <strong>
                      <Link className={styles.credit} to={translatorPath(game.translatorId)}>
                        {person.avatar && <img src={import.meta.env.BASE_URL + person.avatar} alt="" />}
                        <bdi>{translator}</bdi> ←
                      </Link>
                    </strong>
                  </div>
                </div>

                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <path d="M8 2v4" />
                      <path d="M16 2v4" />
                      <path d="M3 10h18" />
                    </svg>
                  </div>

                  <div>
                    <span>سنة الإصدار</span>

                    <strong>{releaseYear || "غير محدد"}</strong>
                  </div>
                </div>

                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="m16 5 3 3" />
                      <path d="M14 10 21 3" />
                    </svg>
                  </div>

                  <div>
                    <span>النسخة المتوافقة</span>

                    <strong dir="ltr">{appVersion || "—"}</strong>
                  </div>
                </div>
              </div>

              {(downloadUrl || nexusModsUrl || linuxDownload) && (
                <div className={styles.actionButtons}>
                  {[
                    [downloadUrl, game.downloadLabel || "تحميل التعريب"],
                    [game.mirrorUrl, game.mirrorLabel || "رابط تحميل إضافي"],
                    [linuxDownload, "تحميل التعريب لنظام Linux"],
                  ].filter(([url]) => url).map(([url, label]) => (
                    <a
                      key={url}
                      href={url}
                      onClick={() => recordDownload(slug, url)}
                      onAuxClick={(event) => {
                        if (event.button === 1) recordDownload(slug, url);
                      }}
                      target="_blank"
                      rel="noopener noreferrer"
                      ref={game.isUnique ? observeMotion : undefined}
                      className={`${styles.downloadButton} ${game.isUnique ? styles.royalDownload : ""}`}
                    >
                      {game.isUnique && <FeaturedAccents compact />}
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 3v12" />
                        <path d="m7 10 5 5 5-5" />
                        <path d="M5 21h14" />
                      </svg>

                      <span>{label}</span>
                    </a>
                  ))}

                  {nexusModsUrl && (
                    <a
                      href={nexusModsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.nexusButton}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 3h7v7" />
                        <path d="M10 14 21 3" />
                        <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
                      </svg>

                      <span>صفحة Nexus Mods</span>
                    </a>
                  )}

                  {downloads[slug] != null && (
                    <span className={styles.downloadCount} data-featured={game.isUnique}>
                      {isMediaFire(downloadUrl) ? "نقرات التحميل" : "التحميلات"} <bdi dir="ltr">{downloads[slug].toLocaleString("en-US")}</bdi>
                    </span>
                  )}
                </div>
              )}
              {(game.sourceUrl || person.supportUrl) && (
                <div className={styles.sourceLinks}>
                  {game.sourceUrl && <a href={game.sourceUrl}>المنشور الأصلي ↗</a>}
                  {person.supportUrl && <a href={person.supportUrl}>دعم المُعرّب ↗</a>}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.contentSection}>
        <div className={styles.contentInner}>
          <div className={styles.contentHeader}>
            <h2>تفاصيل التعريب وطريقة تثبيته</h2>

            <p>تحقّق من توافق التعريب مع إصدار لعبتك، ثم اتّبع خطوات التثبيت.</p>
          </div>

          <div className={styles.detailsGrid}>
            <article className={styles.infoPanel}>
              <div className={styles.panelHeader}>
                <div className={styles.panelIcon}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>

                <h3>عن اللعبة والتعريب</h3>
              </div>

              <p>{description}</p>
            </article>

            {installationSteps.length > 0 && (
              <article className={styles.installPanel}>
                <div className={styles.panelHeader}>
                  <div className={styles.panelIcon}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 11 12 14 22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                  </div>

                  <h3>طريقة التثبيت</h3>
                </div>

                <ol className={styles.installList}>
                  {installationSteps.map((step, index) => (
                    <li key={`${index}-${step}`}>
                      <span className={styles.stepNumber}>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <p>{step}</p>
                    </li>
                  ))}
                </ol>
              </article>
            )}
          </div>
        </div>
      </section>

      <TrailerPlayer
        key={game.folderName}
        title={game.title}
        url={game.trailerUrl}
        fallback={heroBackground}
      />

      {imageCount > 0 && (
        <section className={styles.gallerySection}>
          <div className={styles.galleryInner}>
            <div className={styles.galleryHeader}>
              <div>
                <h2>صور من اللعبة بعد التعريب</h2>

                <p>اضغط على أي صورة لعرضها بالحجم الكامل، ثم تنقّل بين الصور.</p>
              </div>

              <div className={styles.galleryCount}>
                <strong>{imageCount}</strong>
                <span>عدد الصور</span>
              </div>
            </div>

            <div className={styles.thumbnailsGrid}>
              {screenshots.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={styles.thumbnailWrapper}
                  onClick={() => openModal(index)}
                  aria-label={`فتح الصورة ${index + 1}`}
                >
                  <DeferredImage
                    src={galleryPreview(game, index)}
                    fallback={image}
                    alt={`صورة من تعريب ${title} رقم ${index + 1}`}
                  />

                  <div className={styles.thumbnailOverlay}>
                    <div className={styles.zoomButton}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                        <path d="M11 8v6" />
                        <path d="M8 11h6" />
                      </svg>
                    </div>

                    <span>عرض الصورة</span>
                  </div>

                  <span className={styles.thumbnailNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {isModalOpen &&
        createPortal(
          <div
            className={styles.modalOverlay}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={`معرض صور ${title}`}
          >
            <div className={styles.modalTopBar} onClick={(event) => event.stopPropagation()}>
              <div className={styles.modalTitle}>
                <strong>
                  <bdi dir="ltr">{title}</bdi>
                </strong>

                <span>
                  {currentIndex + 1} من {imageCount}
                </span>
              </div>

              <div className={styles.modalActions}>
                {imageCount > 1 && (
                  <button
                    type="button"
                    className={`${styles.modalActionButton} ${isPlaying ? styles.activePlay : ""}`}
                    onClick={() => setIsPlaying((current) => !current)}
                    title="تشغيل تلقائي"
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="5" width="4" height="14" />
                        <rect x="14" y="5" width="4" height="14" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="m8 5 11 7-11 7Z" />
                      </svg>
                    )}

                    <span>{isPlaying ? "إيقاف" : "تلقائي"}</span>
                  </button>
                )}

                <button
                  type="button"
                  className={styles.modalCloseButton}
                  onClick={closeModal}
                  aria-label="إغلاق"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {imageCount > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.navButton} ${styles.rightButton}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    prevImage();
                  }}
                  aria-label="الصورة السابقة"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>

                <button
                  type="button"
                  className={`${styles.navButton} ${styles.leftButton}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    nextImage();
                  }}
                  aria-label="الصورة التالية"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              </>
            )}

            <div
              className={styles.modalImageContainer}
              onClick={(event) => event.stopPropagation()}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <img
                src={screenshots[currentIndex]}
                alt={`عرض مُكبّر للصورة ${currentIndex + 1} من ${title}`}
                className={styles.fullImage}
                draggable="false"
              />

              {imageCount > 1 && (
                <div className={styles.mobileSwipeHint}>اسحب للتنقل بين الصور</div>
              )}
            </div>

            <div className={styles.modalProgress} onClick={(event) => event.stopPropagation()}>
              {screenshots.map((_, index) => (
                <button
                  type="button"
                  key={index}
                  className={`${styles.progressDot} ${
                    index === currentIndex ? styles.activeProgressDot : ""
                  }`}
                  onClick={() => {
                    setCurrentIndex(index);
                    setIsPlaying(false);
                  }}
                  aria-label={`الانتقال إلى الصورة ${index + 1}`}
                />
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default GameDetails;
