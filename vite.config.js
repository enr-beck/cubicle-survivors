import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/* Puts the service worker into the build, with the list of all files and a version made from their content.
   The same version is in the page, so that it notices when it is outdated (src/pwa.js). */
const serviceWorker = {
  name: 'service-worker',
  apply: 'build',
  writeBundle({ dir }) {
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
      .map((file) => file.split(path.sep).join('/'))
      .sort();
    const source = readFileSync(path.join(import.meta.dirname, 'src/service-worker.js'), 'utf8');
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
export default defineConfig({ base: './', plugins: [serviceWorker] });
