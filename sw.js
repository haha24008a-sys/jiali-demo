// Staff dashboard service worker: shows new-order push notifications. Registered only by admin.html (scope admin.html), no caching.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'New order', {
    body: d.body || '', tag: d.tag, icon: 'assets/app-icon-192.png', badge: 'assets/app-icon-192.png', data: { url: 'admin.html' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.includes('admin.html'));
    return w ? w.focus() : clients.openWindow('admin.html');
  }));
});
