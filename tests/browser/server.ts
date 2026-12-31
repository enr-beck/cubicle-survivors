/* Small web server for the build, under the same subpath as on GitHub Pages.
   Unlike with "vite preview", the network can be disconnected and a new version published. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

const BASE = '/cubicle-survivors/';
export const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
export const DIST = path.join(import.meta.dirname, '../../dist');

export async function startServer() {
  const state = { root: DIST, online: true };
  const server = createServer(async (request, response) => {
    if (!state.online) return request.socket.destroy();
    const { pathname } = new URL(request.url!, 'http://localhost');
    try {
      if (!pathname.startsWith(BASE)) throw new Error('outside the subpath');
      const file = decodeURIComponent(pathname.slice(BASE.length)) || 'index.html';
      const body = await readFile(path.join(state.root, file));
      response.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
      response.end(body);
    } catch (e) {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return Object.assign(state, {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}${BASE}`,
    stop() {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    },
  });
}
