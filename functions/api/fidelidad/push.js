// Avisos en el móvil de la tarjeta de puntos
//   GET    /api/fidelidad/push                         → { clave } pública VAPID para suscribirse
//   POST   /api/fidelidad/push  { t, sub }             → guarda la suscripción del móvil (sub = PushSubscription.toJSON())
//   DELETE /api/fidelidad/push  { t, endpoint }        → la borra (el cliente desactiva los avisos)
import { json, dbListo, handle, HttpError, body } from './_lib.js';
import { tablaPush, clavesVapid } from './_push.js';

async function socioDe(DB, t) {
  if (!/^[a-f0-9]{32}$/.test(String(t || ''))) throw new HttpError(404, 'Tarjeta no encontrada.');
  const s = await DB.prepare('SELECT id FROM socios WHERE token = ?').bind(t).first();
  if (!s) throw new HttpError(404, 'Tarjeta no encontrada.');
  return s;
}
const endpointValido = (e) => typeof e === 'string' && e.length < 1000 && /^https:\/\/[^\s]+$/.test(e);

export const onRequestGet = handle(async ({ env }) => {
  const DB = await dbListo(env);
  return json({ clave: (await clavesVapid(DB)).publica });
});

export const onRequestPost = handle(async ({ request, env }) => {
  const b = await body(request);
  const DB = await dbListo(env);
  const socio = await socioDe(DB, b.t);
  const sub = b.sub || {}, k = sub.keys || {};
  if (!endpointValido(sub.endpoint) || !/^[\w-]{40,200}$/.test(k.p256dh || '') || !/^[\w-]{10,60}$/.test(k.auth || '')) throw new HttpError(400, 'Suscripción no válida.');
  await tablaPush(DB);
  await DB.prepare(`INSERT INTO push_subs (socio_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?)
    ON CONFLICT(endpoint) DO UPDATE SET socio_id = excluded.socio_id, p256dh = excluded.p256dh, auth = excluded.auth`).bind(socio.id, sub.endpoint, k.p256dh, k.auth).run();
  const n = await DB.prepare('SELECT COUNT(*) n FROM push_subs WHERE socio_id = ?').bind(socio.id).first();
  if (n.n > 5) await DB.prepare('DELETE FROM push_subs WHERE socio_id = ? AND id NOT IN (SELECT id FROM push_subs WHERE socio_id = ? ORDER BY id DESC LIMIT 5)').bind(socio.id, socio.id).run();
  return json({ ok: true });
});

export const onRequestDelete = handle(async ({ request, env }) => {
  const b = await body(request);
  const DB = await dbListo(env);
  const socio = await socioDe(DB, b.t);
  await tablaPush(DB);
  if (endpointValido(b.endpoint)) await DB.prepare('DELETE FROM push_subs WHERE socio_id = ? AND endpoint = ?').bind(socio.id, b.endpoint).run();
  return json({ ok: true });
});
