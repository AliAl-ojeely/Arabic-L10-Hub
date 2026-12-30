import { useInView } from "../../services/visibility";
import { useState } from "react";
import styles from "./TrailerPlayer.module.css";

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;


// يستخرج معرّف الفيديو من الرابط
function getYoutubeVideoId(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") {
      return null;
    }

    const host = url.hostname.toLowerCase();
    let id = null;

    if (host === "youtu.be" || host === "www.youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (
      ["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(host)
    ) {
      const parts = url.pathname.split("/").filter(Boolean);

      if (parts[0] === "watch") {
        id = url.searchParams.get("v");
      } else if (["embed", "shorts", "live"].includes(parts[0])) {
        id = parts[1];
      }
    }

    return id && VIDEO_ID_PATTERN.test(id) ? id : null;
  } catch {
    return null;
  }
}


// يتحقق من رابط المقطع الدعائي
export default function TrailerPlayer({ title, url, fallback }) {
  const videoId = getYoutubeVideoId(url);

  if (!videoId) {
    return null;
  }

  return <TrailerVideo key={videoId} fallback={fallback} title={title} videoId={videoId} />;
}


// يعرض المعاينة ويشغّل المقطع عند الطلب
function TrailerVideo({ title, videoId, fallback }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [previewRef, near] = useInView(true);
  const [failed, setFailed] = useState(false);
  const resolution = window.matchMedia("(max-width: 600px)").matches
    ? "sddefault"
    : "maxresdefault";
  const thumbnail = `https://i.ytimg.com/vi/${videoId}/${resolution}.jpg`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const embedUrl =
    `https://www.youtube-nocookie.com/embed/${videoId}` + "?autoplay=1&playsinline=1&rel=0";

  return (
    <section className={styles.section} aria-labelledby="game-trailer-title" dir="rtl">
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 id="game-trailer-title">المقطع الدعائي للعبة</h2>
          <p>شاهد العرض الرسمي للعبة {title} مباشرةً على YouTube.</p>
        </div>

        <div className={styles.player}>
          {isPlaying ? (
            <iframe
              className={styles.iframe}
              src={embedUrl}
              title={`المقطع الدعائي للعبة ${title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              ref={previewRef}
              className={styles.previewButton}
              onClick={() => setIsPlaying(true)}
              aria-label={`تشغيل المقطع الدعائي للعبة ${title}`}
            >
              {near && (
                <img
                  className={styles.thumbnail}
                  src={failed ? fallback : thumbnail}
                  alt=""
                  decoding="async"
                  onError={() => setFailed(true)}
                  onLoad={(event) => {
                    if (event.currentTarget.naturalWidth < 320) setFailed(true);
                  }}
                />
              )}

              <span className={styles.playCircle}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l10-6.5-10-6.5Z" />
                </svg>
              </span>

              <span className={styles.playLabel}>تشغيل المقطع الدعائي</span>
            </button>
          )}
        </div>

        <a className={styles.youtubeLink} href={watchUrl} target="_blank" rel="noopener noreferrer">
          مشاهدة المقطع على YouTube
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </a>
      </div>
    </section>
  );
}
