import { matchMaker, Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { createReadStream, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { conta, Sala } from './sala';
// A porta de entrada: limita tentativas por endereço, só aceita páginas conhecidas e, se pedirem, entrega o próprio jogo (é o que o teste em casa usa).
export interface Opcoes { porta: number; origens?: string[]; pasta?: string; atrasDeProxy?: boolean; limite?: number; maximo?: number }
const TIPO: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.webp': 'image/webp' };
export async function abre(o: Opcoes) {
  const http = createServer(), srv = new Server({ transport: new WebSocketTransport({ server: http, maxPayload: 16384, pingInterval: 2500, pingMaxRetries: 2 } as never), greet: false }); srv.define('corrida', Sala); matchMaker.controller.exposedMethods = ['create', 'joinById', 'reconnect'];
  const limite = o.limite ?? 20, vezes = new Map<string, { n: number; ate: number }>(), ip = (q: IncomingMessage) => (o.atrasDeProxy && String(q.headers['x-forwarded-for'] ?? '').split(',').pop()?.trim()) || q.socket.remoteAddress || ''; setInterval(() => { const h = Date.now(); for (const [k, v] of vezes) if (v.ate < h) vezes.delete(k); }, 60000).unref();
  const mesma = (q: IncomingMessage) => { const r = q.headers.origin; if (!r || !o.origens?.length) return true; try { return new URL(r).host === q.headers.host || o.origens.includes(r); } catch { return false; } };
  await srv.listen(o.porta); const antes = http.listeners('request') as ((q: IncomingMessage, r: ServerResponse) => void)[], sobe = http.listeners('upgrade') as ((...a: unknown[]) => void)[]; http.removeAllListeners('request'); http.removeAllListeners('upgrade');
  const diz = (r: ServerResponse, s: number, j: object) => { r.writeHead(s, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); r.end(JSON.stringify(j)); };
  http.on('request', (q: IncomingMessage, r: ServerResponse) => {
    const u = (q.url ?? '/').split('?')[0]; if (u === '/saude') return diz(r, 200, { ok: true, salas: conta.salas, gente: conta.gente });
    if (u.startsWith('/matchmake/')) {
      if (!mesma(q)) return diz(r, 403, { code: 4400, error: 'origem' }); if (q.method === 'OPTIONS') { for (const f of antes) f(q, r); return; } if (q.method !== 'POST') return diz(r, 404, {});
      const k = ip(q), h = Date.now(); let v = vezes.get(k); if (!v || v.ate < h) vezes.set(k, v = { n: 0, ate: h + 60000 }); if (++v.n > limite) return diz(r, 429, { code: 4400, error: 'devagar' }); if (/\/create\//.test(u) && conta.salas >= (o.maximo ?? 60)) return diz(r, 503, { code: 4400, error: 'cheio' }); // tentar adivinhar um código entre 481 milhões, a 20 por minuto, não leva a lugar nenhum
      for (const f of antes) f(q, r); return;
    }
    if (!o.pasta || (q.method !== 'GET' && q.method !== 'HEAD')) return diz(r, 404, {});
    try { const c = normalize(join(o.pasta, decodeURIComponent(u === '/' ? '/index.html' : u))); if (!c.startsWith(normalize(o.pasta) + sep) || !statSync(c).isFile()) throw 0; r.writeHead(200, { 'content-type': TIPO[extname(c)] ?? 'application/octet-stream', 'cache-control': u.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache', 'x-content-type-options': 'nosniff' }); if (q.method === 'HEAD') r.end(); else createReadStream(c).pipe(r); } catch { diz(r, 404, {}); }
  });
  http.on('upgrade', (q: IncomingMessage, s: { destroy(): void }, c: unknown) => { if (!mesma(q)) return s.destroy(); for (const f of sobe) f(q, s, c); });
  return srv;
}
