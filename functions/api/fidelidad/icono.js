// POST /api/fidelidad/icono  { t: TOKEN, icono: 'nigiri' } — el cliente elige el compañero de su tarjeta (columna socios.icono)
import { json, dbListo, handle, HttpError, body, iconoValido } from './_lib.js';

export const onRequestPost = handle(async ({ request, env }) => {
  const b = await body(request);
  const t = String(b.t || '');
  if (!/^[a-f0-9]{32}$/.test(t)) throw new HttpError(404, 'Tarjeta no encontrada.');
  const icono = iconoValido(b.icono);
  const DB = await dbListo(env);
  const r = await DB.prepare('UPDATE socios SET icono = ? WHERE token = ?').bind(icono, t).run();
  if (!r.meta || !r.meta.changes) throw new HttpError(404, 'Tarjeta no encontrada.');
  return json({ ok: true, icono });
});
