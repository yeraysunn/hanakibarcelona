// Service worker de la tarjeta de puntos: SOLO avisos (push). No guarda nada en caché ni intercepta páginas,
// así la tarjeta siempre se carga de la web y nada cambia para quien la tiene en la pantalla de inicio.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Hanaki', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Hanaki', {
    body: d.body || '', icon: '/fidelidad/icono.png', badge: '/fidelidad/icono.png',
    tag: d.tag || 'hanaki', renotify: true, data: { url: d.url || '/fidelidad/tarjeta.html' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || '/fidelidad/tarjeta.html', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if (w.url.indexOf('/fidelidad/') !== -1 && 'focus' in w) { w.navigate(url); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
