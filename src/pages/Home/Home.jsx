import { useInView, usePageVisible } from "../../services/visibility";
import { gamePath } from "../../seo/routes.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { byAddition } from "../../services/catalog";
import { translatorPath, translators } from "../../services/translators";
import CinematicHero from "../../components/CinematicHero/CinematicHero";
import styles from "./Home.module.css";
import CommunityCinematic from "../../components/CommunityCinematic/CommunityCinematic";

const baseUrl = import.meta.env.BASE_URL;
const discordUrl = "https://discord.gg/THPYXggyz";

const questions = [
  {
    question: "إلى ماذا يرمز L10 في اسم المنصة؟",
    answer: <>يشير <bdi>L10</bdi> إلى توطين الألعاب (Localization). والاختصار الشائع للكلمة هو <bdi>L10n</bdi>، لأن بين أول حرف وآخر حرف عشرة أحرف. يشمل التوطين ترجمة الحوار وتكييف الخطوط والقوائم واتجاه الكتابة لتناسب اللاعب العربي.</>,
  },
  {
    question: "هل المنصة لمعرّب واحد أم لعدة معرّبين؟",
    answer: <>تجمع المنصة أعمال معرّبين مستقلين. لكل معرّب صفحة تعرض تعريباته ووسائل التواصل معه، وتجد اسمه في صفحة كل لعبة. يمكنك تصفّح أعمالهم من <Link to="/translators/">صفحة المعرّبين</Link>.</>,
  },
  {
    question: "واجهت مشكلة في التعريب، كيف أتواصل مع المعرّب؟",
    answer: <>اضغط على اسم المعرّب في صفحة اللعبة للوصول إلى حساباته، أو اكتب في قناة «مشاكل التعريبات» على <a href={discordUrl} target="_blank" rel="noopener noreferrer">Discord</a>. أرفق صورة للمشكلة واذكر اسم اللعبة وإصدارها وإصدار التعريب والمتجر ونظام التشغيل.</>,
  },
  {
    question: "هل تستخدمون الذكاء الاصطناعي في التعريب؟",
    answer: "نعم، يختلف استخدامه من مشروع لآخر. يستعين به بعض المعرّبين في الترجمة والمراجعة، ويستخدمه آخرون في مهام تقنية مثل استخراج النصوص وإعادتها إلى اللعبة وإصلاح مشكلات عرض العربية.",
  },
  {
    question: "هل جميع التعريبات مجانية؟",
    answer: "نعم، جميع التعريبات على المنصة مجانية. تحتاج إلى امتلاك اللعبة لتثبيت التعريب، ودعم المعرّب ماديًا اختياري بالكامل.",
  },
  {
    question: "هل تعمل التعريبات على أجهزة الكونسول والهواتف؟",
    answer: "معظم التعريبات مخصّصة للكمبيوتر. إذا كنت تلعب على جهاز منزلي أو هاتف، راجع خانة «النسخة المتوافقة» في صفحة اللعبة. إذا لم يُذكر جهازك، اسأل المعرّب عن توفر نسخة تناسبه قبل التحميل.",
  },
  {
    question: "هل تعمل التعريبات على جميع نسخ اللعبة ومتاجرها؟",
    answer: "يختلف التوافق حسب إصدار اللعبة وملفاتها. قد يعمل تعريب جُرّب على Steam مع نسخة من متجر آخر إذا تطابقت الملفات المطلوبة. راجع تعليمات التثبيت لمعرفة النسخة التي اختبرها المعرّب.",
  },
  {
    question: "هل يؤثر تثبيت التعريب على ملفات الحفظ والإنجازات؟",
    answer: "يعتمد ذلك على اللعبة وطريقة تثبيت التعريب. احتفظ بنسخة احتياطية من ملفات الحفظ قبل التثبيت. وإذا كانت الإنجازات تهمّك، اسأل المعرّب إن كان قد اختبر فتحها على نسختك من اللعبة.",
  },
  {
    question: "التعريب لا يعمل على إصدار لعبتي، ما الحل؟",
    answer: "راجع النسخة المتوافقة وخطوات التثبيت في صفحة اللعبة، وتأكد من لغة النصوص المطلوبة. إذا توقّف التعريب بعد تحديث اللعبة، تحقّق من توفر إصدار أحدث للتعريب. إذا أبلغك المثبّت بعدم التوافق، أوقف التثبيت وأرسل رسالة الخطأ إلى المعرّب.",
  },
  {
    question: "لماذا تظهر الحروف العربية منفصلة أو معكوسة؟",
    answer: "قد تكون المشكلة في الخط أو اتجاه عرض النص. تأكّد من تثبيت ملفات الخط المرفقة بالتعريب، وراجع إعدادات اللغة المطلوبة. إذا استمرت المشكلة، أرسل للمعرّب صورة توضّح الخلل واذكر إن كان يظهر في القوائم أو الحوارات أو كليهما.",
  },
  {
    question: "هل أستطيع طلب تعريب لعبة؟",
    answer: <>نعم، راجع الطلبات السابقة في قناة «طلبات التعريب» على <a href={discordUrl} target="_blank" rel="noopener noreferrer">Discord</a>. إذا لم تجد لعبتك، اقرأ تعليمات القناة ثم أرسل طلبك. يختار كل معرّب مشاريعه بحسب وقته وإمكانية تعريب اللعبة.</>,
  },
  {
    question: "أنا معرّب ألعاب، هل يمكنني الانضمام إلى المنصة؟",
    answer: <>نعم، نرحّب بالمعرّبين المستقلين وفرق التعريب. أرسل لنا عبر <Link to="/contact/">صفحة التواصل</Link> الاسم الذي تودّ عرضه وروابط أعمالك، لنتفق معك على طريقة نشرها ونسبها إليك.</>,
  },
  {
    question: "هل يمكنني إعادة نشر التعريبات على موقعي أو قناتي؟",
    answer: "يمكنك مشاركة رابط صفحة التعريب على موقعك أو قناتك ليصل اللاعبون إلى أحدث إصدار وتعليمات التثبيت. إذا رغبت في إعادة رفع الملفات أو تعديلها أو استخدامها في مشروع آخر، تواصل مع صاحب التعريب للحصول على إذنه أولًا.",
  },
];

const teams = [
  {
    id: 1,
    name: "موقع مُعرّب",
    description: "دليلك إلى تعريبات الألعاب الرسمية وتعريبات المجتمع.",
    image: `${baseUrl}muarrab.webp`,
    link: "https://muarrab.com/",
  },
  {
    id: 2,
    name: "مكتبة أسمر",
    description: "منصة توفر تعريبات حصرية بروابط تحميل مباشرة وتحديثات مستمرة.",
    image: `${baseUrl}asmar.webp`,
    link: "https://asmar-ar.com/",
  },
  {
    id: 3,
    name: "فريق الحلم المتجدد",
    description: "من أعرق الفرق المتخصصة في تعريب الألعاب القصصية والروايات البصرية.",
    image: `${baseUrl}dream.webp`,
    link: "https://etrdream.com/",
  },
  {
    id: 4,
    name: "فريق فلته",
    description: "فريق يقدّم تعريبات متقنة لمجموعة من الألعاب المستقلة والشهيرة.",
    image: `${baseUrl}fltah.webp`,
    link: "https://fltah-translator.com/",
  },
  {
    id: 5,
    name: "العب بالعربي",
    description:
      "منصة رائدة تهدف إلى إثراء المحتوى العربي وتقديم تعريبات عالية الجودة لمختلف منصات الألعاب.",
    image: `${baseUrl}playinarabic.webp`,
    link: "https://www.playinarabic.com/",
  },

  {
    id: 6,
    name: "هشام للتعريب",
    description:
      "منصة عربية متخصصة في تقديم تعريبات الألعاب، تهدف إلى إثراء تجربة اللاعبين وإتاحة المزيد من الألعاب باللغة العربية.",
    image: `${baseUrl}hesham.webp`,
    link: "https://arabichesham.com/",
  },

  {
    id: 7,
    name: "تعريبات",
    description: "يعرض فاضل في هذه المنصة مكتبته الخاصة لتعريبات الألعاب ويتيح تحميلها.",
    image: `${baseUrl}ta3reebat.webp`,
    link: "https://ta3reebat.com/",
  },

  {
    id: 8,
    name: "اي حاكة",
    description: "منصة متخصصة في تقديم تعريبات عالية الجودة للألعاب المستقلة والشهيرة.",
    image: `${baseUrl}anything-ar.webp`,
    link: "https://kking-ar.github.io/anything-ar/",
  },

  {
    id: 9,
    name: "محفظة للتعريبات",
    description: "أرشيف منظّم لتعريبات الألعاب، يتيح لك البحث عن لعبتك والوصول إلى تعريبها بسهولة.",
    image: `${baseUrl}mahfda.blogspot.webp`,
    link: "https://mahfda.blogspot.com/",
  },

  {
    id: 10,
    name: "مدونة تعريب لتعريبات ألعاب الكونسول",
    description: "أرشيف لتعريبات ألعاب الأجهزة المنزلية، ولا سيما ألعاب PS4.",
    image: `${baseUrl}t3reeb.games.webp`,
    link: "https://www.t3reeb.games/",
  },
];

const redditReviews = [
  {
    id: 1,
    user: "u/Disastrous_Tip_7759",
    text: "شكرًا أخي، حبيت أن أخبرك أن تعريبك هو الوحيد اللي يعمل على نسخة لينكس من اللعبة بدون مشاكل.",
  },
  {
    id: 2,
    user: "u/BadOrange8",
    text: "ممتاز يا شيخ، الله يبارك لك ❤️ رغم أن اللعبة لها أكثر من تعريب، بس ما توقعت أحد يعرّبها لنا يدويًا.",
  },
  {
    id: 3,
    user: "u/Chance_Pop_235",
    text: "عجبني أنك غيّرت الأسماء لأسماء الدبلجة 😆",
  },
  {
    id: 4,
    user: "u/BadOrange8",
    text: "الله يجزيك خيرًا، تعرّب ألعاب وتعرّفنا كمان على ألعاب جديدة ممتازة، أول مرة أسمع عنها.",
  },
  {
    id: 5,
    user: "لاعب عربي (اسم مستعار)",
    text: "أسطورتي أنت، يا ريت ترجع تنزّل لنا تعريبات 🙂 💔",
  },
  {
    id: 6,
    user: "u/OddMoney951",
    text: "دائمًا مبدع كعادتك، وتهمّك الجودة، وإذا اختفى علي العجيلي فترة يعني is cooking 🔥👌",
  },
  {
    id: 7,
    user: "u/OddMoney951",
    text: "دائمًا أتحمّس لتعريباتك 🔥",
  },
  {
    id: 8,
    user: "محب التعريب (اسم مستعار)",
    text: "الحق يُقال، مشتاق لتعريباتك. 💔 🙂",
  },
];

const highlights = [
  {
    id: 1,
    title: "تعريبات منظّمة",
    description: "لكل لعبة صفحة تعرض تفاصيل التعريب وصورًا منه وخطوات تثبيته.",
  },
  {
    id: 2,
    title: "تجربة عربية",
    description: "واجهة عربية تُقرأ من اليمين إلى اليسار وتتكيف مع شاشات الهواتف.",
  },
  {
    id: 3,
    title: "مجتمع واحد",
    description: "مساحة تجمع اللاعبين والمهتمين بالتعريب وتساعد على إبقاء المشاريع متاحة.",
  },
];

const latestGames = byAddition.slice(0, 3);
const translatorCounts = new Map();
for (const { translatorId } of byAddition) {
  translatorCounts.set(translatorId, (translatorCounts.get(translatorId) ?? 0) + 1);
}


// يعرض أحدث التعريبات ومحتوى المجتمع
const Home = () => {
  const [reviewRef, inView] = useInView();
  const visible = usePageVisible();
  const [currentReview, setCurrentReview] = useState(0);
  const [openQuestion, setOpenQuestion] = useState(null);


  // يبدّل تعليقات اللاعبين تلقائيًا
  useEffect(() => {
    if (!inView || !visible) return;
    const reviewInterval = setInterval(() => {
      setCurrentReview((prev) => (prev === redditReviews.length - 1 ? 0 : prev + 1));
    }, 9000);

    return () => clearInterval(reviewInterval);
  }, [inView, visible]);

  return (
    <div className={styles.homeContainer} dir="rtl">
      <CinematicHero slides={byAddition} />

      <section className={styles.highlightsSection}>
        <div className={styles.highlightsGrid}>
          {highlights.map((item) => (
            <article key={item.id} className={styles.highlightCard}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.latestSection}`}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionHeader}>
            <h2 className={`${styles.sectionTitle} cursor-title`}>أحدث الإضافات</h2>
            <p className={styles.sectionDescription}>آخر ما أُضيف إلى مكتبة التعريبات.</p>
          </div>

          {latestGames.length > 0 && (
            <div className={styles.gamesGrid}>
              {latestGames.map((game) => (
                <Link
                  to={gamePath(game.folderName)}
                  key={game.folderName}
                  className={styles.gameCard}
                >
                  <div className={styles.posterContainer}>
                    <img src={game.coverImage} alt={game.title} loading="lazy" />
                  </div>

                  <div className={styles.gameInfo}>
                    <h3>
                      <bdi dir="ltr">{game.title}</bdi>
                    </h3>
                    <div className={styles.gameLink}>عرض التفاصيل</div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className={styles.centerAction}>
            <Link to="/translations/" className={styles.viewAllButton}>
              عرض جميع التعريبات
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.centerSectionHeader}>
            <h2 className={`${styles.sectionTitle} cursor-title`}>مجتمع التعريب العربي</h2>
            <p className={styles.sectionDescription}>
              مجموعة من الفرق والمواقع التي أسهمت في إثراء تجربة الألعاب باللغة العربية.
            </p>
          </div>

          <CommunityCinematic sites={teams} />
        </div>
      </section>

      <section className={styles.translatorSection} aria-labelledby="home-translators">
        <div className={styles.sectionInner}>
          <h2 id="home-translators" className={`${styles.sectionTitle} cursor-title`}>معرّبو المنصة</h2>
          <div className={styles.translatorGrid}>
            {translators.map(({ id, name, avatar }) => (
              <Link key={id} to={translatorPath(id)} className={styles.translatorCard}>
                <span className={styles.avatar} aria-hidden="true">
                  {avatar ? <img src={baseUrl + avatar} alt="" loading="lazy" /> : name[0]}
                </span>
                <span>
                  <bdi>{name}</bdi>
                  <small>التعريبات <strong>{translatorCounts.get(id) ?? 0}</strong></small>
                </span>
                <span className={styles.profileArrow} aria-hidden="true">←</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.reviewsSection}`}>
        <div className={styles.sectionInner}>
          <div className={styles.centerSectionHeader}>
            <h2 className={`${styles.sectionTitle} cursor-title`}>ماذا يقول اللاعبون؟</h2>
            <small className={styles.reviewNote}>
              رُوجعت التعليقات لغويًا مع الحفاظ على لهجة أصحابها.
            </small>
          </div>

          <div ref={reviewRef} className={styles.reviewContainer}>
            <div className={styles.reviewStage}>
              {redditReviews.map((review, index) => (
                <div
                  key={review.id}
                  className={`${styles.reviewCard} ${
                    index === currentReview ? styles.activeReviewCard : ""
                  }`}
                  aria-hidden={index !== currentReview}
                >
                  <div className={styles.redditUser}>
                    <div className={styles.redditIcon}>
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-2.5-11.5c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5zm5 0c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5zm-2.5 5c-1.933 0-3.5-1.119-3.5-2.5h7c0 1.381-1.567 2.5-3.5 2.5z" />
                      </svg>
                    </div>

                    <div>
                      <strong>{review.user}</strong>
                      <span>Reddit</span>
                    </div>
                  </div>

                  <p className={styles.reviewText}>{review.text}</p>
                </div>
              ))}
            </div>

            <div className={styles.carouselDots}>
              {redditReviews.map((review, index) => (
                <button
                  type="button"
                  key={review.id}
                  className={`${styles.dot} ${index === currentReview ? styles.activeDot : ""}`}
                  onClick={() => setCurrentReview(index)}
                  aria-label={`عرض التعليق ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.discordSection}>
        <div className={styles.discordGlow} />

        <div className={styles.discordContent}>
          <div className={styles.discordIcon}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.317 4.3698A19.7913 19.7913 0 0015.885 3a13.687 13.687 0 00-.566 1.169 18.27 18.27 0 00-5.658 0A12.594 12.594 0 009.089 3a19.736 19.736 0 00-4.432 1.373C1.854 8.57 1.095 12.661 1.475 16.692a17.992 17.992 0 005.431 2.743 13.953 13.953 0 001.307-1.676 11.46 11.46 0 01-2.056-.988c.173-.126.342-.257.506-.391a14.223 14.223 0 0012.454 0c.166.135.335.266.506.391a11.66 11.66 0 01-2.06.989 13.961 13.961 0 001.307 1.675 17.977 17.977 0 005.433-2.742c.446-4.673-.762-8.727-3.986-12.323zM8.02 14.222c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419s.955-2.428 2.157-2.428 2.176 1.094 2.157 2.428c0 1.334-.955 2.419-2.157 2.419z" />
            </svg>
          </div>

          <div className={styles.discordText}>
            <h2>انضم إلى مجتمعنا على Discord</h2>
            <p>
              تابع آخر أخبار التعريبات، وشارك اقتراحاتك، واحصل على المساعدة، وتواصل مباشرةً مع
              المجتمع.
            </p>
          </div>

          <a
            href={discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.discordButton}
          >
            الانضمام إلى الخادم
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </a>
        </div>
      </section>

      <section className={styles.faq} aria-labelledby="faq-title">
        <h2 id="faq-title" className={`${styles.sectionTitle} cursor-title`}>الأسئلة المتكررة</h2>
        {questions.map(({ question, answer }, index) => {
          const expanded = openQuestion === index;
          const answerId = `faq-answer-${index}`;
          return (
            <div key={question} className={styles.faqItem} data-open={expanded}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={answerId}
                onClick={() => setOpenQuestion(expanded ? null : index)}
              >
                {question}
              </button>
              <div id={answerId} className={styles.faqAnswer} inert={!expanded}>
                <div><p>{answer}</p></div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default Home;
