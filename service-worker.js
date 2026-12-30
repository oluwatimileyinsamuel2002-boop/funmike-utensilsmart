
const CACHE_NAME = "funmike-utensilsmart-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./logo.png",
    "./manifest.json",
    "./funmike-category-images/kitchen-utensils.jpg",
    "./funmike-category-images/cookware.jpg",
    "./funmike-category-images/home-appliances.jpg",
    "./funmike-category-images/dining-essentials.jpg",
    "./funmike-category-images/souvenirs.jpg",
    "./funmike-category-images/selfcare-items.jpg"
];

// Install and cache the website files
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
    );

    self.skipWaiting();
});

// Activate the new service worker
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

// Load pages from the network, using cache when offline
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    // Do not interfere with Firebase or other external services
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then(response => {
                if (response && response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            })
            .catch(() =>
                caches.match(event.request).then(cached =>
                    cached || (
                        event.request.mode === "navigate"
                            ? caches.match("./index.html")
                            : undefined
                    )
                )
            )
    );
});
