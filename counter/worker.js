import { mediaGames } from "../src/services/mediafire.js";

const origins = new Set(["https://arabic-l10-hub.pages.dev", "https://alial-ojeely.github.io"]);

export default {
  // يعرض الأعداد ويسجّل نقرة واحدة لكل لعبة وعنوان شبكة في الدقيقة
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!origins.has(origin)) return new Response(null, { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const { pathname } = new URL(request.url);
    try {
      if (request.method === "GET" && pathname === "/counts") {
        const { results } = await env.DB.prepare("SELECT slug, clicks FROM mediafire_clicks").all();
        const counts = Object.fromEntries([...mediaGames].map((slug) => [slug, 0]));
        for (const { slug, clicks } of results) {
          if (mediaGames.has(slug)) counts[slug] = clicks;
        }
        return Response.json(counts, { headers });
      }

      const slug = pathname.match(/^\/click\/([a-z0-9-]+)$/)?.[1];
      if (request.method !== "POST" || !mediaGames.has(slug)) {
        return new Response(null, { status: 404, headers });
      }
      const ip = request.headers.get("CF-Connecting-IP");
      if (!ip) return new Response(null, { status: 403, headers });
      const { success } = await env.LIMIT.limit({ key: ip + ":" + slug });
      if (!success) return new Response(null, { status: 429, headers });

      const row = await env.DB.prepare(
        "INSERT INTO mediafire_clicks (slug, clicks) VALUES (?, 1) " +
        "ON CONFLICT(slug) DO UPDATE SET clicks = clicks + 1 RETURNING clicks",
      ).bind(slug).first();
      return Response.json(row, { headers });
    } catch {
      return new Response(null, { status: 503, headers });
    }
  },
};
