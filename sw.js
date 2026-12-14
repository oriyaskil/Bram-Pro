const CACHE_NAME = "baram-pro-v3";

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

// אסטרטגיית Network-First נקייה: תמיד בודק גרסה חדשה מהשרת,
// מתעלם מתוספי דפדפן ומקריאות API של Google Apps Script
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (!event.request.url.startsWith("http")) return;
  if (event.request.url.includes("script.google.com") || event.request.url.includes("googleusercontent.com")) return;

  const fetchRequest = event.request.mode === "navigate"
    ? new Request(event.request, { cache: "no-cache" })
    : event.request;

  event.respondWith(
    fetch(fetchRequest)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === "basic") {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});