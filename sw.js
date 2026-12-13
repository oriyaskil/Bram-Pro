const CACHE_NAME = "baram-pro-v2";

// התקנה מיידית ללא המתנה לסגירת לשוניות ישנות
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

// ניקוי אוטומטי של כל המטמונים הישנים ותפיסת שליטה מיידית
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// אסטרטגיית Network-First: תמיד מושך קודם את הגרסה החדשה מהשרת,
// ורק אם אין קליטה בשטח — נופל לגרסה השמורה במטמון
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
