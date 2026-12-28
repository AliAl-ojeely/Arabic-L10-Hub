import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { metadataEntries, pageMetadata } from "./metadata.js";


// يزامن بيانات الصفحة مع الرابط
export default function RouteSeo() {
  const { pathname } = useLocation();


  // يحدّث العنوان والوسوم والبيانات المنظّمة
  useEffect(() => {
    const meta = pageMetadata(pathname);
    document.title = meta.title;
    for (const [attribute, key, value] of metadataEntries(meta)) {
      let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
      if (!value) {
        element?.remove();
        continue;
      }
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.append(element);
      }
      element.setAttribute("content", value);
    }
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (meta.canonical) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.append(canonical);
      }
      canonical.href = meta.canonical;
    } else {
      canonical?.remove();
    }
    // Keep static and client metadata consistent, including back/forward navigation.
    let schema = document.getElementById("seo-jsonld");
    if (meta.schema) {
      if (!schema) {
        schema = document.createElement("script");
        schema.type = "application/ld+json";
        schema.id = "seo-jsonld";
        document.head.append(schema);
      }
      schema.textContent = JSON.stringify(meta.schema);
    } else {
      schema?.remove();
    }
  }, [pathname]);
  return null;
}
