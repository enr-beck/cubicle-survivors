/* Builds the page for the old address into dist-move, see src/move. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, transformWithOxc } from 'vite';
import type { Plugin } from 'vite';
import { fontLicenses } from './vite.config.ts';

const serviceWorker: Plugin = {
  name: 'service-worker',
  async generateBundle() {
    const worker = path.join(import.meta.dirname, 'src/move/service-worker.ts');
    const { code: source } = await transformWithOxc(readFileSync(worker, 'utf8'), worker, {
      sourcemap: false,
    });
    this.emitFile({ type: 'asset', fileName: 'service-worker.js', source });
  },
};

export default defineConfig({
  root: 'src/move',
  publicDir: '../../public',
  build: { outDir: '../../dist-move', emptyOutDir: true },
  base: './',
  plugins: [fontLicenses, serviceWorker],
});
