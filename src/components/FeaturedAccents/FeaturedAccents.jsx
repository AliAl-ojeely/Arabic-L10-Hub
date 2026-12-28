import styles from "./FeaturedAccents.module.css";


// يضيف الشرائط والقصاصات الذهبية
export default function FeaturedAccents({ compact = false }) {
  return (
    <>
      <span
        className={`${styles.uniqueRibbons} ${compact ? styles.compact : ""}`}
        role={compact ? undefined : "img"}
        aria-label={compact ? undefined : "تعريب مميز"}
        aria-hidden={compact || undefined}
      >
        <span className={styles.uniqueRibbon} />
        <span className={styles.uniqueRibbon} />
      </span>
      <span className={styles.uniqueConfetti} aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => (
          <span key={index} />
        ))}
      </span>
    </>
  );
}
