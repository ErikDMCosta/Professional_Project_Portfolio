// npm install && npm run build  →  upload the contents of dist/
import { transform } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const read = (f) => readFile(f, "utf8");
const min = async (f, loader) =>
  (await transform(await read(f), { loader, minify: true })).code;

await rm("dist", { recursive: true, force: true });
for (const d of ["images", "fonts", "vendor"])
  await cp(d, `dist/${d}`, { recursive: true });
await cp(".htaccess", "dist/.htaccess");
await mkdir("dist/js");

const script = await min("js/script.js", "js");
const i18n = await min("js/i18n.js", "js");
const css = (await min("css/style.css", "css")).replaceAll(
  "../fonts/",
  "fonts/",
);
const v = createHash("sha1")
  .update(script + i18n + css)
  .digest("hex")
  .slice(0, 8);

await writeFile("dist/js/script.js", script);
await writeFile("dist/js/i18n.js", i18n);
await writeFile(
  "dist/index.html",
  (await read("index.html"))
    .replace(
      '<link rel="stylesheet" href="css/style.css">',
      () => `<style>${css}</style>`,
    ) // no render-blocking request
    .replace('src="js/script.js"', `src="js/script.js?v=${v}"`),
);
