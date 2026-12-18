import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Translations from './pages/Translations/Translations';
import GameDetails from './pages/GameDetails/GameDetails';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';
import ScrollToTopButton from './components/ScrollToTopButton/ScrollToTopButton';
import './App.css';
import RouteSeo from './seo/RouteSeo.jsx';

function App() {
    const location = useLocation();

    const [isAppLoading, setIsAppLoading] = useState(() => {
        // The prerendered document already contains useful content.
        if (document.querySelector('[data-seo-static]')) return false;
        try { return !sessionStorage.getItem('hasVisitedThisSession'); }
        catch { return false; }
    });

    // 1. التأثير الخاص بشاشة التحميل
    useEffect(() => {
        if (isAppLoading) {
            const timer = setTimeout(() => {
                setIsAppLoading(false);
                try { sessionStorage.setItem('hasVisitedThisSession', 'true'); } catch { /* storage unavailable */ }
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [isAppLoading]);

    // 2. التأثير الجديد الخاص بالتمرير للأعلى (Scroll to Top)
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]); // يعمل هذا التأثير في كل مرة يتغير فيها رابط الصفحة

    if (isAppLoading) {
        return (
            <div className="global-loading-screen">
                <div className="custom-spinner"></div>
                <h2 className="loading-text">جارٍ تجهيز المنصة…</h2>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <RouteSeo />
            <Navbar />
            <main style={{ flex: '1', display: 'flex' }}>
                <div key={location.pathname} className="page-transition">
                    <Routes location={location}>
                        <Route path="/" element={<Home />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/translations" element={<Translations />} />
                        <Route path="/translations/:slug" element={<GameDetails />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="*" element={<section className="seo-not-found" dir="rtl"><h1>الصفحة غير موجودة</h1><p>لم نتمكن من العثور على الصفحة المطلوبة.</p><Link to="/translations/">العودة إلى التعريبات</Link></section>} />
                    </Routes>
                </div>
            </main>
            <Footer />
            <ScrollToTopButton />
        </div>
    );
}

export default App;