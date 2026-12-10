/* Last step of "npm run build". It finishes dist/index.html in three ways.

   1. Writes the page's HTML into it, so the content is in the file itself: search engines and link
      previews read it, and it is on screen before the script has loaded. React then picks the markup
      up in the browser (src/main.jsx).

   2. Loads the script and stylesheet as plain files. Vite writes <script type="module" crossorigin>,
      which browsers refuse to load from a folder on disk. The script is built as one plain file
      (see vite.config.js), so "defer" does the same job and dist/index.html opens with a double-click
      as well as from a web server.

   3. Leaves out the note that the source index.html shows when it is opened straight from the folder. */
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const page = path.join(root, 'dist/index.html');
const server = path.join(root, 'dist-server');

/* replace exactly one match, or stop the build: a silent miss would ship a broken page */
function swap(html, what, find, replacement) {
  if (!find.test(html)) throw new Error(`prerender: dist/index.html has no ${what}`);
  return html.replace(find, replacement);
}

const { render } = await import(pathToFileURL(path.join(server, 'entry-server.js')).href);

let html = await readFile(page, 'utf8');
html = swap(html, 'module script tag', /<script type="module" crossorigin (src="\.\/assets\/[^"]+")><\/script>/, '<script defer $1></script>');
html = swap(html, 'stylesheet tag', /<link rel="stylesheet" crossorigin (href="\.\/assets\/[^"]+")>/, '<link rel="stylesheet" $1>');
html = swap(html, 'only-in-source block', /<!-- only-in-source[\s\S]*?<!-- \/only-in-source -->\n?/, '');
html = swap(html, '<!--app-html--> marker', /<!--app-html-->/, () => render());

await writeFile(page, html);
await rm(server, { recursive: true, force: true });   // only needed for this step
console.log('dist/index.html: page written in, script and stylesheet set to load as plain files');
