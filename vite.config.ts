import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, transformWithOxc } from 'vite';
import type { Plugin } from 'vite';

/* Puts the licenses of all fonts that src/style.css loads into the build. The Open Font License requires its text
   and the copyright notice to come with every copy of the fonts. */
export const fontLicenses: Plugin = {
  name: 'font-licenses',
  apply: 'build',
  generateBundle() {
    const read = (file: string) => readFileSync(path.join(import.meta.dirname, file), 'utf8');
    const fonts = new Set(
      [...read('src/style.css').matchAll(/@import '(@fontsource\/[^/']+)/g)].map((m) => m[1]),
    );
    if (!fonts.size) throw new Error('src/style.css: no fonts found for the licenses');
    const source = [...fonts]
      .map((font) => `${font}\n\n${read(`node_modules/${font}/LICENSE`).trim()}\n`)
      .join(`\n${'='.repeat(80)}\n\n`);
    this.emitFile({ type: 'asset', fileName: 'licenses/fonts.txt', source });
  },
};

/* Puts the service worker into the build, with the list of all files and a version made from their content.
   The same version is in the page, so that it notices when it is outdated (src/pwa.ts). */
const serviceWorker: Plugin = {
  name: 'service-worker',
  apply: 'build',
  async writeBundle(options) {
    const dir = options.dir!;
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
      .map((file) => file.split(path.sep).join('/'))
      .sort();
    const worker = path.join(import.meta.dirname, 'src/service-worker.ts');
    const { code: source } = await transformWithOxc(readFileSync(worker, 'utf8'), worker, {
      sourcemap: false,
    });
    const hash = createHash('sha256').update(source);
    for (const file of files) hash.update(file).update(readFileSync(path.join(dir, file)));
    const version = hash.digest('hex').slice(0, 12);
    const page = path.join(dir, 'index.html');
    const html = readFileSync(page, 'utf8');
    const marked = html.replace('name="version" content=""', `name="version" content="${version}"`);
    if (marked === html) throw new Error('index.html: the place for the version is missing');
    writeFileSync(page, marked);
    writeFileSync(
      path.join(dir, 'service-worker.js'),
      `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${source}`,
    );
  },
};

/* Relative paths, so that the build also runs in a subfolder (GitHub Pages: /cubicle-survivors/). */
export default defineConfig({ base: './', plugins: [fontLicenses, serviceWorker] });
