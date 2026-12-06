// POST /api/fidelidad/icono  { t: TOKEN, icono: 'nigiri' } — el cliente elige el compañero de su tarjeta (columna socios.icono)
import { json, dbListo, handle, HttpError, body, iconoValido } from './_lib.js';
import { estadisticasSocio, compDisponible, DESBLOQUEO, EXCLUSIVOS, exclusivosDe } from './_extras.js';

export const onRequestPost = handle(async ({ request, env }) => {
  const b = await body(request);
  const t = String(b.t || '');
  if (!/^[a-f0-9]{32}$/.test(t)) throw new HttpError(404, 'Tarjeta no encontrada.');
  const icono = iconoValido(b.icono);
  const DB = await dbListo(env);
  const socio = await DB.prepare('SELECT * FROM socios WHERE token = ?').bind(t).first();
  if (!socio) throw new HttpError(404, 'Tarjeta no encontrada.');
  // Los exclusivos, solo para su dueño
  if (icono in EXCLUSIVOS && !exclusivosDe(socio).includes(icono)) throw new HttpError(403, 'Este compañero no está disponible.');
  // Los compañeros bloqueados se consiguen con visitas
  if (icono in DESBLOQUEO) {
    const s = await estadisticasSocio(DB, socio);
    if (!compDisponible(icono, s.visitas, socio.icono)) throw new HttpError(403, `Este compañero se desbloquea en tu visita ${DESBLOQUEO[icono]}.`);
  }
  await DB.prepare('UPDATE socios SET icono = ? WHERE id = ?').bind(icono, socio.id).run();
  return json({ ok: true, icono });
});
