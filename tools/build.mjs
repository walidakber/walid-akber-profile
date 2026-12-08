// Ships a minified, comment-free build of src/index.html as the public index.html.
// The readable source stays in src/ and is never published.
import { readFile, writeFile } from "node:fs/promises";
import { minify } from "html-minifier-terser";

const SRC = new URL("../src/index.html", import.meta.url);
const OUT = new URL("../index.html", import.meta.url);

const source = await readFile(SRC, "utf8");

const build = await minify(source, {
  collapseWhitespace: true,
  conservativeCollapse: true,
  removeComments: true,
  removeRedundantAttributes: true,
  removeEmptyAttributes: false,
  removeAttributeQuotes: false,
  useShortDoctype: true,
  minifyCSS: {
    level: 2
  },
  minifyJS: {
    compress: {
      passes: 2,
      drop_console: false,
      ecma: 2020
    },
    mangle: {
      toplevel: false,
      reserved: ["PROFILE", "SpiderHunt"]
    },
    format: {
      comments: false
    }
  },
  ignoreCustomComments: [/^!/]
});

if (!build.includes("</html>")) {
  throw new Error("Minified output looks broken, refusing to write.");
}

await writeFile(OUT, build, "utf8");

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`src/index.html ${kb(Buffer.byteLength(source))} -> index.html ${kb(Buffer.byteLength(build))}`);
