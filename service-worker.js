/**
 * Taeafi Service Worker — Full Offline App Shell Caching
 */
const CACHE_NAME = 'taeafi-offline-v3.3.5';

const APP_SHELL = [
    './',
    './index.html',
    './offline.html',
    './manifest.json',
    './version.txt',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './css/variables.css',
    './css/reset.css',
    './css/typography.css',
    './css/components.css',
    './css/mobile.css',
    './css/tablet.css',
    './css/desktop.css',
    './css/utilities.css',
    './css/themes.css',
    './css/multi-habit.css',
    './css/welcome.css',
    './css/quick-actions.css',
    './css/xp-bar.css',
    './css/tasbih.css',
    './css/menstrual-cycle-women.css',
    './css/hormonal-wellness-men.css',
    './css/v33-features.css',
    './data/content.js',
    './data/adhkar.js',
    './data/achievements.js',
    './data/challenges.js',
    './data/duas.js',
    './data/nutrition.js',
    './data/exercises.js',
    './data/food-conflicts.js',
    './data/relapse-analysis.js',
    './js/storage.js',
    './js/data-update-manager.js',
    './js/permissions.js',
    './js/notifications.js',
    './js/counter.js',
    './js/router.js',
    './js/multi-habit-recovery.js',
    './js/habit-controls.js',
    './js/smart-notifications.js',
    './js/search.js',
    './js/backup.js',
    './js/quick-actions.js',
    './js/app-lock.js',
    './js/themes.js',
    './js/xp-system.js',
    './js/xp-bar.js',
    './js/user-manager.js',
    './js/optimization.js',
    './js/app.js',
    './pages/welcome.js',
    './pages/home.js',
    './pages/Forgetfulness.js',
    './pages/habits.js',
    './pages/habit-deep-dive.js',
    './pages/habit-detail.js',
    './pages/spiritual.js',
    './pages/tasbih.js',
    './pages/recovery.js',
    './pages/policies.js',
    './pages/settings.js',
    './pages/menstrual-cycle-women.js',
    './pages/hormonal-wellness-men.js',
    './pages/stats.js',
    './pages/quiz.js',
    './pages/duas.js',
    './pages/leaderboard.js',
    './pages/journal.js',
    './pages/challenge-game.js',
    './pages/prayer-box.js',
    './pages/calendar.js',
    './pages/nutrition.js',
    './pages/exercises.js',
    './pages/food-conflicts.js',
    './pages/relapse-analysis.js',
    './pages/21-day.js',
    './pages/savings.js',
    './pages/emergency-plan.js',
    './pages/urge-tracker.js',
    './pages/certificates.js',
    './pages/wellness-tracker.js',
    './pages/report.js',
    './pages/evening-review.js',
    './pages/alternative-habits.js',
    './pages/customize-home.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                APP_SHELL.map((url) =>
                    fetch(url, { cache: 'reload', credentials: 'same-origin' })
                        .then((res) => {
                            if (!res || !res.ok) return null;
                            const ct = (res.headers.get('content-type') || '').toLowerCase();
                            if ((url.endsWith('.js') || url.endsWith('.css')) && ct.includes('text/html')) {
                                return null;
                            }
                            return cache.put(url, res);
                        })
                        .catch(() => null)
                )
            );
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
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

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                    }
                    return res;
                })
                .catch(async () => {
                    const cached = await caches.match('./index.html');
                    return cached || caches.match('./offline.html') || new Response('Offline', { status: 503 });
                })
        );
        return;
    }

    const isCodeAsset = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');

    // Network-first for same-origin app assets so updates apply immediately,
    // with safe offline fallback to cached copies (never returning HTML for JS/CSS).
    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200) {
                    const ct = (res.headers.get('content-type') || '').toLowerCase();
                    if (!isCodeAsset || !ct.includes('text/html')) {
                        const copy = res.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
                    }
                }
                return res;
            })
            .catch(async () => {
                const cached = await caches.match(req, { ignoreSearch: true });
                return cached || new Response('', { status: 503, statusText: 'Offline' });
            })
    );
});
