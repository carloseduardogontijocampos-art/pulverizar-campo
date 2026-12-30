/* Pulverizar Campo – guarda o app no aparelho para abrir sem internet. Troque a versão a cada publicação. */
const VERSAO = "pvz-campo-2026-12-30a";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const rq = e.request; if (rq.method !== "GET" || new URL(rq.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSAO).then(async c => {
    const guardado = await c.match(rq, { ignoreSearch: true }) || (rq.mode === "navigate" ? await c.match("./index.html") : undefined);
    const rede = fetch(rq).then(r => { if (r && r.ok) c.put(rq, r.clone()); return r; }).catch(() => null);
    return guardado || (await rede) || new Response("Sem internet e o app ainda não foi guardado neste aparelho.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }));
});
