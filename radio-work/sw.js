self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'Новое Радио', { body: d.body || '', icon: 'icon-192.png', tag: 'n' + (d.id || Date.now()), data: { tab: d.tab, ref: d.ref } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, hash = '#go-' + (d.tab || 'home') + (d.ref ? '-' + d.ref : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ go: hash }); return c.focus(); }
    return self.clients.openWindow(self.registration.scope + hash);
  }));
});
