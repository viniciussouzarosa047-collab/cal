// Entrega o compromisso como um arquivo .ics de verdade, para o iPhone abrir no Calendário.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (!u.pathname.endsWith('/evento.ics')) return;
  let ics = '';
  try {
    const b64 = (u.searchParams.get('d') || '').replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    ics = new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  } catch (err) { ics = ''; }
  if (!ics.startsWith('BEGIN:VCALENDAR')) {
    e.respondWith(new Response('Compromisso inválido', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    return;
  }
  e.respondWith(new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="compromisso.ics"',
      'Cache-Control': 'no-store'
    }
  }));
});
