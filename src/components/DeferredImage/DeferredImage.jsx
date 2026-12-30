import { useInView } from "../../services/visibility";


// يؤجل طلب الصورة حتى اقترابها مع إبقاء مساحة البطاقة محجوزة
export default function DeferredImage({ src, alt, eager = false, fallback, ...props }) {
  const [ref, near] = useInView(true);
  const ready = eager || near;
  return (
    <img
      {...props}
      ref={eager ? undefined : ref}
      src={ready ? src : undefined}
      alt={ready ? alt : ""}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      onError={fallback ? (event) => {
        const image = event.currentTarget;
        if (image.getAttribute("src") !== fallback) image.src = fallback;
      } : undefined}
    />
  );
}
