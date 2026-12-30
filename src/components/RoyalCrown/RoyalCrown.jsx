import { observeMotion } from "../../services/visibility";
import styles from "./RoyalCrown.module.css";

const ROYAL_PARTICLES = Array.from({ length: 14 }, (_, index) => index);


// يعرض التاج وزخارفه
export default function RoyalCrown() {
  return (
    <span ref={observeMotion} className={styles.royalIconScene} aria-hidden="true">
      <span className={styles.royalParticles}>
        {ROYAL_PARTICLES.map((index) => (
          <span key={index} className={styles.royalParticle} />
        ))}
      </span>
      <span className={styles.royalCrown}>
        <span className={styles.royalShine} />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9l4.5 3.5L12 5l4.5 7.5L21 9l-2 9H5L3 9Z" />
          <path d="M6 18h12" />
          <circle cx="3" cy="9" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="5" r="1" fill="currentColor" stroke="none" />
          <circle cx="21" cy="9" r="1" fill="currentColor" stroke="none" />
        </svg>
      </span>
    </span>
  );
}
