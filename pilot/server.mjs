import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { adapter, localStore, requireAccess } from './adapter.mjs';

const assets = new Map([['/', 'index.html'], ['/app.js','app.js'], ['/style.css','style.css']]);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const firebase = process.argv.includes('--firebase');
let store;
if (firebase) {
  const { seed } = await import('./test/seed.mjs');
  await seed();
  store = (await import('./firebase.mjs')).firebaseStore;
} else store = localStore();
const api = adapter(store);

function only(data, names) {
  requireAccess(Object.keys(data).length === names.length && names.every(k => Object.hasOwn(data,k)));
}
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'");
  res.setHeader('Referrer-Policy','no-referrer');
  const host = '127.0.0.1:' + server.address().port;
  try {
    requireAccess(req.headers.host === host);
    if (req.method === 'GET' && assets.has(req.url)) {
      const file = assets.get(req.url);
      res.setHeader('Content-Type', types[file.split('.').pop()] + '; charset=utf-8');
      return res.end(await readFile(new URL('./web/' + file, import.meta.url)));
    }
    requireAccess(req.method === 'POST' && req.headers.origin === 'http://' + host &&
      req.headers['content-type'] === 'application/json');
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      requireAccess(body.length <= 1024);
    }
    const data = JSON.parse(body);
    requireAccess(data && typeof data === 'object' && !Array.isArray(data));
    const id = req.headers.authorization?.match(/^Bearer ([a-f0-9-]+)$/)?.[1];
    let result = {};
    switch (req.url) {
      case '/login':
        only(data, ['code','pin']);
        result = await api.signIn(data.code, data.pin);
        break;
      case '/read':
        only(data, []);
        result = await api.read(id);
        break;
      case '/write':
        await api.write(id, data);
        break;
      case '/logout':
        only(data, []);
        api.signOut(id);
        break;
      default: throw new Error();
    }
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify(result));
  } catch {
    res.writeHead(403).end();
  }
});
server.listen(process.argv.includes('--ephemeral') ? 0 : 4173, '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + server.address().port);
});
