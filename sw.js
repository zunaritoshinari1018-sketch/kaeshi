// カエシの Service Worker(圏外でもアプリを開くための仕組み)
// 版の名前と保存するファイル一覧は、ビルド時に下の2行へ埋め込まれる。
// 会話の内容は扱わない。保存するのはアプリ本体のファイルだけ。
const VERSION = "kaeshi-1thezg6";
const PRECACHE = [
  "./",
  "./assets/index-DJwRD4ch.css",
  "./assets/index-DVM7Sc3d.js",
  "./assets/webllm-W-nzAv40.js",
  "./icons/apple-touch-icon-180.png",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("kaeshi-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 他のサイトへの通信には手を出さない
  if (url.origin !== self.location.origin) return;

  // ページを開くときは、保存済みのアプリの入口を使う(圏外でも開ける)
  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(new URL("./", self.registration.scope).href, { cacheName: VERSION, ignoreVary: true }).then((hit) => hit ?? fetch(req)),
    );
    return;
  }

  // それ以外は、保存済みならそれを使い、なければ通信する。
  // assets/ のファイル(小さいAIの部品など)は、一度取ったら保存して圏外でも使えるようにする
  event.respondWith(
    caches.match(req, { cacheName: VERSION, ignoreVary: true }).then(
      (hit) =>
        hit ??
        fetch(req).then((res) => {
          if (res.ok && url.pathname.includes("/assets/")) {
            const copy = res.clone();
            void caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
