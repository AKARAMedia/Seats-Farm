import { defineConfig, loadEnv } from "vite";
import { readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const projectRoot = import.meta.dirname;
const pagesRoot = resolve(projectRoot, "src/pages"); // site root: URLs mirror folders here
const outDir = resolve(projectRoot, "dist");

// Every index.html under src/pages is a page, so new pages need no config change.
function findPages(dir) {
  const pages = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) pages.push(...findPages(full));
    else if (name === "index.html") pages.push(full);
  }
  return pages;
}

// Images live in a public Supabase Storage bucket, not in the repo.
// Rewrites /assets/images/<file> to the bucket URL in the HTML and the built CSS.
function supabaseImages(imagesBase) {
  const from = /\/assets\/images\//g;
  return {
    name: "supabase-images",
    transformIndexHtml: (html) => html.replace(from, imagesBase),
    closeBundle() {
      const css = join(outDir, "assets", "css", "style.css");
      try {
        writeFileSync(css, readFileSync(css, "utf8").replace(from, imagesBase));
      } catch (e) {
        // No CSS in dist (e.g. dev server): nothing to rewrite.
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, "VITE_");
  if (!env.VITE_SUPABASE_URL) throw new Error("VITE_SUPABASE_URL is not set (see .env.example)");
  const imagesBase = env.VITE_SUPABASE_URL.replace(/\/$/, "") + "/storage/v1/object/public/images/";

  return {
    root: pagesRoot,
    publicDir: resolve(projectRoot, "public"),
    envDir: projectRoot,
    appType: "mpa",
    plugins: [supabaseImages(imagesBase)],
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: {
        input: Object.fromEntries(
          findPages(pagesRoot).map((file) => {
            const dir = relative(pagesRoot, file).split(sep).slice(0, -1).join("-");
            return [dir || "index", resolve(file)];
          })
        ),
      },
    },
  };
});
