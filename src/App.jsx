import Translators from "./pages/Translators/Translators";
import { translators, translatorPath } from "./services/translators";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { preloadPage } from "./services/images";
import brandMark from "./assets/arabic-l10-mark.webp";
import { usePageVisible } from "./services/visibility";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import Home from "./pages/Home/Home";
import ScrollToTopButton from "./components/ScrollToTopButton/ScrollToTopButton";
import "./App.css";
import RouteSeo from "./seo/RouteSeo.jsx";
import Translations from "./pages/Translations/Translations";
import GameDetails from "./pages/GameDetails/GameDetails";
import About from "./pages/About/About";
import Contact from "./pages/Contact/Contact";

const entrances = ["rise", "glide", "settle", "focus-in", "unfold"];


// يختار حركة دخول مختلفة
function randomEntrance(previous) {
  const choices = entrances.filter((name) => name !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}


// يتحقق من أول زيارة في الجلسة
function firstVisit() {
  try {
    return !sessionStorage.getItem("hasVisitedThisSession");
  } catch {
    return true;
  }
}


// يدير صفحات الموقع وشاشة البداية
function App() {
  const location = useLocation();
  const [starting, setStarting] = useState(firstVisit);
  const main = useRef(null);
  const visible = usePageVisible();


  // ينهي شاشة البداية بعد ثلاث ثوانٍ
  useEffect(() => {
    if (!starting) return;
    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem("hasVisitedThisSession", "true");
      } catch {
        /* Storage may be blocked. */
      }
      setStarting(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [starting]);


  // يضبط حركة دخول الصفحة
  useLayoutEffect(() => {
    if (starting) return;
    const { dataset } = main.current;
    dataset.entrance = randomEntrance(dataset.entrance);
  }, [location.key, starting]);


  // يعيد الصفحات إلى الأعلى باستثناء المكتبة
  useLayoutEffect(() => {
    // The library restores its own position after rendering its filtered grid.
    if (!/^\/translations\/?$/.test(location.pathname)) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.key, location.pathname]);

  if (starting) {
    preloadPage(location.pathname);
    return (
      <div className="library-splash" role="status">
        <img
          src={brandMark}
          fetchPriority="high"
          width="84"
          height="84"
          alt=""
        />
        <span>جارٍ تحميل المكتبة…</span>
      </div>
    );
  }

  return (
    <div
      data-motion-paused={visible ? undefined : ""}
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <RouteSeo />
      <Navbar />
      <main ref={main} style={{ flex: "1", display: "flex" }}>
        <div className="page-transition" key={location.key}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/translators" element={<Translators />} />
            {translators.map((person) => (
              <Route key={person.id} path={translatorPath(person.id)} element={<Translators person={person} />} />
            ))}
            <Route path="/about" element={<About />} />
            <Route path="/translations" element={<Translations />} />
            <Route path="/translations/:slug" element={<GameDetails />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="*"
              element={
                <section className="seo-not-found" dir="rtl">
                  <h1>الصفحة غير موجودة</h1>
                  <p>لم نتمكن من العثور على الصفحة المطلوبة.</p>
                  <Link to="/translations/">العودة إلى التعريبات</Link>
                </section>
              }
            />
          </Routes>
        </div>
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}

export default App;
