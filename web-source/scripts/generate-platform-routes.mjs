import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, "..");
const output = path.resolve(project, "../platform-dist");
const routes = JSON.parse(await readFile(path.join(project, "src/site-routes.json"), "utf8"));
const template = await readFile(path.join(output, "index.html"), "utf8");
const site = "https://atavision.ir";
const esc = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const languages = ["fa", "en"];
const localizedPath = (route, language) => language === "en" ? (route.path === "/" ? "/en/" : `/en${route.path}`) : route.path;

function makeHtml(route, language, includeAlternates = true) {
  const title = route.title[language];
  const description = route.description[language];
  const url = `${site}${localizedPath(route, language)}`;
  const english = language === "en";
  const image = `${site}/${english ? "og-image-en.png" : "og-image.png"}`;
  const graph = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url,
    inLanguage: english ? "en" : "fa-IR",
    isPartOf: { "@type": "WebSite", name: english ? "AtaVision" : "عطاویژن", url: `${site}${english ? "/en/" : "/"}` },
    primaryImageOfPage: { "@type": "ImageObject", url: image },
  };
  const cleanAlternates = template.split(String.fromCharCode(10)).filter((line) => !line.includes('<link rel="alternate" hreflang=')).join(String.fromCharCode(10));
  let html = cleanAlternates
    .replace(/<html\b[^>]*>/i, `<html lang="${english ? "en" : "fa"}" dir="${english ? "ltr" : "rtl"}" class="dark">`)
    .replace(/<title>[^<]*<\/title>/i, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta\s+property="og:locale"[^>]*>/i, `<meta property="og:locale" content="${english ? "en_US" : "fa_IR"}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${esc(title)}" />`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${esc(description)}" />`)
    .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${image}" />`)
    .replace(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${esc(title)}" />`)
    .replace(/<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${esc(description)}" />`)
    .replace(/<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${image}" />`)
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">${JSON.stringify(graph)}</script>`);
  const alternateFa = `${site}${localizedPath(route, "fa")}`;
  const alternateEn = `${site}${localizedPath(route, "en")}`;
  if (includeAlternates) {
    html = html.replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />\n    <link rel="alternate" hreflang="fa-IR" href="${alternateFa}" />\n    <link rel="alternate" hreflang="en" href="${alternateEn}" />\n    <link rel="alternate" hreflang="x-default" href="${alternateFa}" />`);
  }
  return html;
}

const sitemapEntries = [];
for (const route of routes) {
  for (const language of languages) {
    const routePath = localizedPath(route, language);
    const directory = path.join(output, routePath.replace(/^\//, ""));
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "index.html"), makeHtml(route, language));
    sitemapEntries.push({ route, language, url: `${site}${routePath}` });
  }
}

const notFoundRoute = {
  path: "/404.html",
  title: { fa: "صفحه پیدا نشد | عطاویژن", en: "Page not found | AtaVision" },
  description: { fa: "این نشانی در عطاویژن پیدا نشد.", en: "This address could not be found on AtaVision." },
};
const notFoundDocument = makeHtml(notFoundRoute, "fa", false)
  .replace(/<link\s+rel="canonical"[^>]*>/i, '<meta name="robots" content="noindex,follow" />');
await writeFile(path.join(output, "404.html"), notFoundDocument);
await writeFile(path.join(output, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: https://atavision.ir/sitemap.xml\n");
await copyFile(path.join(project, "../CNAME"), path.join(output, "CNAME"));
await writeFile(path.join(output, ".nojekyll"), "");
for (const file of [
  "AtaVision-88.0.0.13-Offline-Release.zip",
  "apple-touch-icon.png",
  "og-image.png",
  "og-image-en.png",
]) {
  await copyFile(path.join(project, "..", file), path.join(output, file));
}

const urlset = sitemapEntries.map(({ route, language, url }) => {
  const faUrl = `${site}${localizedPath(route, "fa")}`;
  const enUrl = `${site}${localizedPath(route, "en")}`;
  return `  <url>\n    <loc>${url}</loc>\n    <xhtml:link rel="alternate" hreflang="fa-IR" href="${faUrl}" />\n    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${faUrl}" />\n  </url>`;
}).join("\n");
await writeFile(path.join(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlset}\n</urlset>\n`);
console.log(`Generated ${sitemapEntries.length} localized route documents, 404 page, sitemap, and robots.txt in ${output}`);
