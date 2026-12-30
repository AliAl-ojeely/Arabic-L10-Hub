import { useCallback, useState, useSyncExternalStore } from "react";


// يشارك حالة التبويب بين المؤثرات والمؤقتات
function subscribe(listener) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}


// يتحقق من ظهور التبويب
const isVisible = () => !document.hidden;


// يوقف المؤقتات عند مغادرة التبويب
export function usePageVisible() {
  return useSyncExternalStore(subscribe, isVisible);
}


// يشارك مراقبًا واحدًا بين العناصر ذات مسافة الرصد نفسها
function createObserver(margin) {
  if (typeof IntersectionObserver === "undefined") return null;
  const listeners = new WeakMap();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) listeners.get(entry.target)?.(entry.isIntersecting);
  }, { rootMargin: margin });

  return (node, update) => {
    listeners.set(node, update);
    observer.observe(node);
    return () => {
      listeners.delete(node);
      observer.unobserve(node);
    };
  };
}

const nearby = createObserver("320px 0px");
const onscreen = createObserver("64px");


// يرصد اقتراب العنصر ويفصل المراقب بعد أول ظهور عند الطلب
export function useInView(once = false) {
  const [visible, setVisible] = useState(!onscreen);
  const ref = useCallback((node) => {
    if (!node || !onscreen) return;
    if (!once) return onscreen(node, setVisible);
    const stop = nearby(node, (inView) => {
      if (!inView) return;
      stop();
      setVisible(true);
    });
    return stop;
  }, [once]);
  return [ref, visible];
}


// يوقف الحركات المستمرة خارج مجال الرؤية ويستأنفها من موضعها
export function observeMotion(node) {
  if (!node || !onscreen) return;
  return onscreen(node, (visible) => node.toggleAttribute("data-motion-paused", !visible));
}
