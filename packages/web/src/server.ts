// Deploy-compat entrypoint: the platform's release pipeline bundles
// packages/web/src/server.ts as the production server. The real sandbox
// preview server lives in the protected __server.ts (which pm2 runs here).
//
// This file additionally serves the build-time SEO prerendered HTML
// (see scripts/prerender.ts) for the public marketing routes, so Googlebot
// and `curl` get the same title/meta/content a real browser would render,
// instead of the one generic index.html shell every route used to share.
// Every other request (API, static assets, unknown paths) behaves exactly
// like `__server.ts`.
import app from "./api";
import { insightsEn } from "./web/i18n/insights-en";
import { insightsAr } from "./web/i18n/insights-ar";

const port = Number(process.env.PORT ?? 3000);
const distDir = `${import.meta.dir}/../dist`;
const indexPath = `${distDir}/index.html`;
const prerenderDir = `${distDir}/prerendered`;

let manifest: Record<string, string> = {};
try {
  const raw = await Bun.file(`${prerenderDir}/manifest.json`).text();
  manifest = JSON.parse(raw);
} catch {
  manifest = {};
}

// A missing or empty manifest means every route will silently fall back to
// the bare SPA shell below — exactly the failure mode that shipped to
// production twice with no visible error. `scripts/prerender.ts` now fails
// the build itself when this happens, so reaching this point with an empty
// manifest means the build step didn't run as part of deploy at all. Log it
// as loudly as possible on every single request (not just at startup) so
// it is unmissable in any production log viewer, instead of only a
// discoverable-if-you-happen-to-check startup line.
if (Object.keys(manifest).length === 0) {
  console.error(
    "[server] FATAL CONFIG: dist/prerendered/manifest.json is missing or empty. " +
      "Every route is serving the bare SPA shell with zero SEO content. " +
      "This means `bun run build` either didn't run, or its `prerender` step " +
      "didn't run/complete before this server started. Check the build logs.",
  );
}


// ---------------------------------------------------------------------------
// Per-article share tags, injected at request time.
//
// Facebook / LinkedIn / WhatsApp / X crawlers never run JS, so they only see
// the raw HTML. If the build-time prerender snapshot is missing (or the deploy
// pipeline skipped that step), every article would share the generic
// homepage title + image. This builds the correct tags straight from the
// article data, so sharing works regardless of the prerender step.
// ---------------------------------------------------------------------------
const SITE = "https://saltus-one.com";

function esc(v: string) {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function setMeta(html: string, attr: "name" | "property", key: string, content: string) {
  const tag = `<meta ${attr}="${key}" content="${esc(content)}" />`;
  const re = new RegExp(`<meta\\s+${attr}="${key}"[^>]*>`, "i");
  return re.test(html) ? html.replace(re, () => tag) : html.replace("</head>", () => `${tag}\n</head>`);
}

function shareCardFor(cover: string) {
  const m = /^\/images\/(.+)\.(png|jpe?g|webp)$/.exec(cover);
  return m ? `/og/${m[1]}.jpg` : "/og-image.png";
}

async function renderArticleShell(slug: string, isAr: boolean): Promise<Response | null> {
  const post = (isAr ? insightsAr : insightsEn).find((p) => p.slug === slug);
  if (!post) return null;
  const file = Bun.file(indexPath);
  if (!(await file.exists())) return null;
  let html = await file.text();

  const title = `${post.title} | Saltus ONE`;
  const desc = post.excerpt;
  const image = `${SITE}${shareCardFor(post.cover)}`;
  const canonical = `${SITE}/insights/${slug}`;
  const ogUrl = isAr ? `${canonical}?lang=ar` : canonical;

  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  html = setMeta(html, "name", "description", desc);
  if (post.keywords) html = setMeta(html, "name", "keywords", post.keywords);
  html = setMeta(html, "property", "og:type", "article");
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", desc);
  html = setMeta(html, "property", "og:url", ogUrl);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "property", "og:image:secure_url", image);
  html = setMeta(html, "property", "og:image:type", "image/jpeg");
  html = setMeta(html, "property", "og:image:alt", post.title);
  html = setMeta(html, "property", "og:locale", isAr ? "ar_JO" : "en_US");
  html = setMeta(html, "property", "og:locale:alternate", isAr ? "en_US" : "ar_JO");
  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", desc);
  html = setMeta(html, "name", "twitter:image", image);
  html = setMeta(html, "name", "twitter:image:alt", post.title);
  if (!/rel="canonical"/.test(html)) {
    html = html.replace("</head>", () => `<link rel="canonical" href="${canonical}" />\n</head>`);
  }
  if (isAr) html = html.replace(/<html lang="en"[^>]*>/, '<html lang="ar" dir="rtl">');

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function normalizePathname(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname || "/";
}

function getStaticFilePath(pathname: string) {
  const cleanPath = decodeURIComponent(pathname).replace(/^\/+/, "").replaceAll("..", "");
  return cleanPath ? `${distDir}/${cleanPath}` : indexPath;
}

const server = Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api")) {
      return app.fetch(request);
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const route = normalizePathname(url.pathname);
      const isAr = url.searchParams.get("lang") === "ar";
      const prerenderedFile = (isAr && manifest[`${route}?lang=ar`]) || manifest[route];
      if (prerenderedFile) {
        const file = Bun.file(`${prerenderDir}/${prerenderedFile}`);
        if (await file.exists()) {
          return new Response(file, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        }
      }
    }

    if (request.method === "GET" || request.method === "HEAD") {
      const m = /^\/insights\/([^/]+)$/.exec(normalizePathname(url.pathname));
      if (m) {
        const res = await renderArticleShell(decodeURIComponent(m[1]!), url.searchParams.get("lang") === "ar");
        if (res) return res;
      }
    }

    const filePath = getStaticFilePath(url.pathname);
    const file = Bun.file(filePath);

    if (await file.exists()) {
      return new Response(file);
    }

    const index = Bun.file(indexPath);
    if (await index.exists()) {
      return new Response(index, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return new Response("Build output not found. Run `bun run build` first.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  },
});

console.log(`Web server listening on http://localhost:${server.port} (${Object.keys(manifest).length} prerendered routes)`);
