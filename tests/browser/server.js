/* Kleiner Webserver für den Build, unter demselben Unterpfad wie auf GitHub Pages.
   Anders als bei „vite preview“ lässt sich das Netz trennen und eine neue Version veröffentlichen. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';

const BASE = '/cubicle-survivors/';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
export const DIST = path.join(import.meta.dirname, '../../dist');

export async function startServer() {
  const state = { root: DIST, online: true };
  const server = createServer(async (request, response) => {
    if (!state.online) return request.socket.destroy();
    const { pathname } = new URL(request.url, 'http://localhost');
    try {
      if (!pathname.startsWith(BASE)) throw new Error('außerhalb des Unterpfads');
      const file = decodeURIComponent(pathname.slice(BASE.length)) || 'index.html';
      const body = await readFile(path.join(state.root, file));
      response.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
      response.end(body);
    } catch (e) {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return Object.assign(state, {
    url: `http://127.0.0.1:${server.address().port}${BASE}`,
    stop() {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    },
  });
}
