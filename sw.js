// Ao publicar mudanças, troque o número da versão.
const VERSAO = 'magnum-18';
const CASCO = ['./', 'index.html', 'estilo.css', 'tema.js', 'config.js', 'ajustes.js', 'nomes.js', 'gosto.js', 'elo.js', 'elo-base.js', 'obra.js', 'leva.js', 'suwa.js', 'danger.js', 'app.js', 'titulos.json', 'manifest.webmanifest', 'icones/icone.svg', 'icones/marca.svg', 'imagens/qr.svg', 'arte/halo.svg', ...['opus', 'sistema', 'vitoriano', 'lua', 'seita', 'necro', 'danger'].flatMap(t => [`arte/${t}.webp`, `arte/moldura-${t}.svg`, `arte/fundo-${t}.svg`]), 'icones/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(CASCO.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('magnum-') && k !== VERSAO && k !== 'magnum-letras' && k !== 'magnum-recebido').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // arquivo mandado por "Compartilhar" de outro app (Google Drive, por exemplo)
  if (r.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/receber')) {
    e.respondWith((async () => {
      const c = await caches.open('magnum-recebido'); let n = 0;
      try { for (const f of (await r.formData()).getAll('lista')) if (f && f.arrayBuffer) await c.put(`recebido/${Date.now()}-${n++}`, new Response(f, { headers: { 'x-nome': encodeURIComponent(f.name || 'arquivo') } })) } catch { }
      return Response.redirect(new URL('./?acao=arquivo', self.registration.scope), 303) })());
    return;
  }
  if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('magnum-letras').then(async c => (await c.match(r)) || fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x })));
    return;
  }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  // rede primeiro para sempre abrir a versão nova; sem internet, usa a guardada
  e.respondWith(fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' }).then(x => { if (x.ok) { const y = x.clone(); caches.open(VERSAO).then(c => c.put(r, y)) } return x })
    .catch(async () => (await caches.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
