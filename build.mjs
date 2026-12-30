// npm install && npm run build  →  upload the contents of dist/
import { transform } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const read = (f) => readFile(f, "utf8");
const min = async (f, loader) =>
  (await transform(await read(f), { loader, minify: true })).code;

// check before deleting dist/, so a failed build never publishes an unstyled page
const source = await read("index.html");
const cssLink = /<link\s+rel="stylesheet"\s+href="css\/style\.css"\s*\/?>/;
if (!cssLink.test(source))
  throw new Error("Stylesheet link not found in index.html");

await rm("dist", { recursive: true, force: true });
for (const d of ["images", "fonts", "vendor"])
  await cp(d, `dist/${d}`, { recursive: true });
await cp(".htaccess", "dist/.htaccess");
await mkdir("dist/js");

const script = await min("js/script.js", "js");
const i18n = await min("js/i18n.js", "js");
// the CSS is inlined into dist/index.html, so ../fonts/ must become fonts/
const css = (await min("css/style.css", "css")).replaceAll(
  "../fonts/",
  "fonts/",
);

// vendor files are cached for a year too, so they also change the version
const vendor =
  (await read("vendor/swiper-bundle.min.js")) +
  (await read("vendor/swiper-bundle.min.css"));
const v = createHash("sha1")
  .update(script + i18n + css + vendor)
  .digest("hex")
  .slice(0, 8);

await writeFile("dist/js/script.js", script);
await writeFile("dist/js/i18n.js", i18n);
await writeFile(
  "dist/index.html",
  source
    .replace(cssLink, () => `<style>${css}</style>`) // no render-blocking request
    .replace('src="js/script.js"', `src="js/script.js?v=${v}"`),
);
