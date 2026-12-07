// GeoVesta's service worker: shows push notifications from the game's server (raids, messages, trades, price alerts)
// and opens the game when one is tapped. It doesn't touch page loads (no fetch handler), so updates work as before.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
	let d = {};
	try {
		d = event.data ? event.data.json() : {};
	} catch (e) {
		d = { title: 'GeoVesta', body: event.data ? event.data.text() : '' };
	}
	const data = d.data || {};
	event.waitUntil(self.registration.showNotification(d.title || 'GeoVesta', {
		body: d.body || '',
		icon: 'icon-192.png',
		badge: 'icon-192.png',
		tag: data.cat || 'geovesta',
		renotify: true,
		data,
	}));
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const data = event.notification.data || {};
	event.waitUntil((async () => {
		const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
		for (const c of open) {
			if (c.url.includes('/geovesta/')) {
				c.postMessage({ gvOpen: data });   // the game opens what it's about
				return c.focus();
			}
		}
		return self.clients.openWindow('./?gvopen=' + encodeURIComponent(JSON.stringify(data)));
	})());
});
