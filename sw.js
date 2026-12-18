// 旧URLの後片付け用。古いアプリの保存データ(本体・小さいAI)をすべて消し、自分も解除して、
// 開いている画面を新しい場所の案内ページ(このURLの index.html)に切り替える。
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key);
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      for (const client of clients) client.navigate(client.url);
    })(),
  );
});
