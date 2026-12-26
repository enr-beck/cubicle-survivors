import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/* Legt den Service Worker in den Build, mit der Liste aller Dateien und einer Version aus deren Inhalt.
   Dieselbe Version steht in der Seite, damit sie merkt, wenn sie veraltet ist (src/pwa.js). */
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
    if (marked === html) throw new Error('index.html: Platz für die Version fehlt');
    writeFileSync(page, marked);
    writeFileSync(
      path.join(dir, 'service-worker.js'),
      `const VERSION = ${JSON.stringify(version)};\nconst FILES = ${JSON.stringify(files)};\n${source}`,
    );
  },
};

/* Relative Pfade, damit der Build auch in einem Unterordner läuft (GitHub Pages: /cubicle-survivors/). */
export default defineConfig({ base: './', plugins: [serviceWorker] });
