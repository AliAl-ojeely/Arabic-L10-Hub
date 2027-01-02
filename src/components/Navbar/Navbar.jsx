import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import brandMark from "../../assets/arabic-l10-mark.webp";
import styles from "./Navbar.module.css";


// يعرض زر تبديل المظهر
const ThemeToggle = ({ theme, onClick, className }) => {
  const isLight = theme === "light";
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-label={isLight ? "تفعيل الوضع الداكن" : "تفعيل الوضع الفاتح"}
      title={isLight ? "الوضع الداكن" : "الوضع الفاتح"}
      aria-pressed={isLight}
    >
      {isLight ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.7 13A9 9 0 0 1 11 3.3 9 9 0 1 0 20.7 13Z" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
    </button>
  );
};


// يعرض شريط التنقل وقائمة الهاتف
const Navbar = () => {
  const { pathname, state } = useLocation();

  const [isOverHero, setIsOverHero] = useState(() => window.scrollY + 74 < window.innerHeight);

  const [isOpen, setIsOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const burgerRef = useRef(null);
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "light" ? "light" : "dark",
  );


  // يبدّل المظهر ويحفظ الاختيار
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next === "light" ? "light" : "";
    try {
      localStorage.setItem("arabic-l10-theme", next);
    } catch {
      /* Storage may be disabled. */
    }
    setTheme(next);
  };


  // يغلق قائمة الهاتف
  const closeMenu = () => {
    setIsOpen(false);
  };


  // يفتح قائمة الهاتف أو يغلقها
  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };


  // يمنع تمرير الخلفية أثناء فتح القائمة
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }


    // يغلق القائمة بمفتاح الهروب
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);

        requestAnimationFrame(() => {
          burgerRef.current?.focus();
        });
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);


  // يتابع تغيّر عرض النافذة
  useEffect(() => {
    // يغلق قائمة الهاتف عند اتساع الشاشة
    const handleResize = () => {
      if (window.innerWidth > 820) {
        setIsOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);


  // يربط ظهور الشريط بالتمرير وحجم الشاشة
  useEffect(() => {
    let frameId = null;


    // يضبط ظهور الشريط حسب التمرير
    const updateNavbarFade = () => {
      frameId = null;

      const navbarHeight = window.innerWidth <= 820 ? 68 : 74;

      setIsOverHero(window.scrollY + navbarHeight < window.innerHeight);

      if (window.innerWidth <= 820 || isOpen) {
        setScrollProgress(0);
        return;
      }

      const fadeStart = 24;
      const fadeEnd = 280;
      const scrollY = window.scrollY;

      const progress = Math.min(1, Math.max(0, (scrollY - fadeStart) / (fadeEnd - fadeStart)));

      setScrollProgress(progress);
    };


    // يجدول تحديث الشريط للإطار التالي
    const requestFadeUpdate = () => {
      if (frameId !== null) {
        return;
      }

      frameId = window.requestAnimationFrame(updateNavbarFade);
    };

    requestFadeUpdate();

    window.addEventListener("scroll", requestFadeUpdate, {
      passive: true,
    });

    window.addEventListener("resize", requestFadeUpdate);

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      window.removeEventListener("scroll", requestFadeUpdate);
      window.removeEventListener("resize", requestFadeUpdate);
    };
  }, [isOpen, pathname]);

  const navbarOpacity = isOpen ? 1 : 1 - scrollProgress;
  const navbarShift = isOpen ? 0 : -18 * scrollProgress;
  const navbarHidden = !isOpen && scrollProgress >= 0.995;

  const navbarSurface = pathname === "/" && isOverHero ? "cinematic" : "light";


  // يميّز رابط الصفحة الحالية
  const getNavLinkClass = ({ isActive }) =>
    isActive ? `${styles.navLink} ${styles.activeLink}` : styles.navLink;

  return (
    <>
      <header
        className={styles.navbar}
        data-nav-surface={navbarSurface}
        style={{
          opacity: navbarOpacity,
          transform: `translate3d(0, ${navbarShift}px, 0)`,
          visibility: navbarHidden ? "hidden" : "visible",
          pointerEvents: navbarHidden ? "none" : "auto",
        }}
      >
        <div className={styles.navInner}>
          <Link to="/" className={styles.logo} onClick={closeMenu} aria-label="Arabic L10 Hub">
            <img
              className={styles.logoMark}
              src={brandMark}
              alt=""
              width="46"
              height="46"
              decoding="async"
            />
            <span className={styles.logoText}>
              <span>ARABIC</span>
              <strong>L10</strong>
              <span>HUB</span>
            </span>
          </Link>

          <nav className={styles.desktopNav} aria-label="التنقل الرئيسي">
            <ul className={styles.navLinks}>
              <li>
                <NavLink to="/" end className={getNavLinkClass}>
                  الرئيسية
                </NavLink>
              </li>

              <li>
                <NavLink to="/translations/" state={state} className={getNavLinkClass}>
                  التعريبات
                </NavLink>
              </li>

              <li>
                <NavLink to="/translators/" className={getNavLinkClass}>
                  <span>المُعرّبون</span>
                </NavLink>
              </li>

              <li>
                <NavLink to="/about/" className={getNavLinkClass}>
                  عن المشروع
                </NavLink>
              </li>

              <li>
                <NavLink to="/contact/" className={getNavLinkClass}>
                  تواصل معي
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className={styles.navActions}>
            <ThemeToggle
              theme={theme}
              onClick={toggleTheme}
              className={`${styles.themeButton} ${styles.desktopThemeButton}`}
            />
            <a
              href="https://discord.gg/THPYXggyz"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.discordButton}
              aria-label="Discord"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.317 4.3698A19.7913 19.7913 0 0015.885 3a13.687 13.687 0 00-.566 1.169 18.27 18.27 0 00-5.658 0A12.594 12.594 0 009.089 3a19.736 19.736 0 00-4.432 1.373C1.854 8.57 1.095 12.661 1.475 16.692a17.992 17.992 0 005.431 2.743 13.953 13.953 0 001.307-1.676 11.46 11.46 0 01-2.056-.988c.173-.126.342-.257.506-.391a14.223 14.223 0 0012.454 0c.166.135.335.266.506.391a11.66 11.66 0 01-2.06.989 13.961 13.961 0 001.307 1.675 17.977 17.977 0 005.433-2.742c.446-4.673-.762-8.727-3.986-12.323zM8.02 14.222c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419z" />
              </svg>

              <span>Discord</span>
            </a>

            <button
              ref={burgerRef}
              type="button"
              className={`${styles.burgerButton} ${isOpen ? styles.activeBurger : ""}`}
              onClick={toggleMenu}
              aria-label={isOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`${styles.menuOverlay} ${isOpen ? styles.showOverlay : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <aside
        id="mobile-navigation"
        className={`${styles.mobileMenu} ${isOpen ? styles.showMenu : ""}`}
        inert={!isOpen}
        role="dialog"
        aria-modal={isOpen ? "true" : undefined}
        aria-label="قائمة التنقل"
      >
        <div className={styles.mobileHeader}>
          <Link to="/" className={styles.mobileLogo} onClick={closeMenu}>
            <img
              className={styles.logoMark}
              src={brandMark}
              alt=""
              width="44"
              height="44"
              decoding="async"
            />
            <span className={styles.mobileLogoText}>
              <span>ARABIC</span>
              <strong>L10</strong>
              <span>HUB</span>
            </span>
          </Link>

          <ThemeToggle
            theme={theme}
            onClick={toggleTheme}
            className={`${styles.themeButton} ${styles.mobileThemeButton}`}
          />
          <button
            type="button"
            className={styles.closeButton}
            onClick={closeMenu}
            aria-label="إغلاق القائمة"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className={styles.mobileBody}>
          <nav aria-label="التنقل للجوال">
            <ul className={styles.mobileLinks}>
              <li>
                <NavLink to="/" end className={getNavLinkClass} onClick={closeMenu}>
                  <span className={styles.mobileLinkIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 11 12 4l9 7" />
                      <path d="M5 10v10h14V10" />
                    </svg>
                  </span>

                  <span>الرئيسية</span>
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/translations/"
                  state={state}
                  className={getNavLinkClass}
                  onClick={closeMenu}
                >
                  <span className={styles.mobileLinkIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                    </svg>
                  </span>

                  <span>التعريبات</span>
                </NavLink>
              </li>

              <li>
                <NavLink to="/translators/" className={getNavLinkClass} onClick={closeMenu}>
                  <span className={styles.mobileLinkIcon} aria-hidden="true">✦</span>
                  <span>المُعرّبون</span>
                </NavLink>
              </li>

              <li>
                <NavLink to="/about/" className={getNavLinkClass} onClick={closeMenu}>
                  <span className={styles.mobileLinkIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4" />
                      <path d="M12 8h.01" />
                    </svg>
                  </span>

                  <span>عن المشروع</span>
                </NavLink>
              </li>

              <li>
                <NavLink to="/contact/" className={getNavLinkClass} onClick={closeMenu}>
                  <span className={styles.mobileLinkIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
                    </svg>
                  </span>

                  <span>تواصل معي</span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>

        <div className={styles.mobileFooter}>
          <a
            href="https://discord.gg/THPYXggyz"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.mobileDiscord}
            onClick={closeMenu}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.317 4.3698A19.7913 19.7913 0 0015.885 3a13.687 13.687 0 00-.566 1.169 18.27 18.27 0 00-5.658 0A12.594 12.594 0 009.089 3a19.736 19.736 0 00-4.432 1.373C1.854 8.57 1.095 12.661 1.475 16.692a17.992 17.992 0 005.431 2.743 13.953 13.953 0 001.307-1.676 11.46 11.46 0 01-2.056-.988c.173-.126.342-.257.506-.391a14.223 14.223 0 0012.454 0c.166.135.335.266.506.391a11.66 11.66 0 01-2.06.989 13.961 13.961 0 001.307 1.675 17.977 17.977 0 005.433-2.742c.446-4.673-.762-8.727-3.986-12.323zM8.02 14.222c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419z" />
            </svg>

            <div>
              <strong>انضم إلى Discord</strong>
              <span>تواصل مع مجتمع التعريب</span>
            </div>

            <svg
              className={styles.discordArrow}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </a>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
