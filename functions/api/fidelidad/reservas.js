// GET /api/fidelidad/reservas?t=TOKEN — reservas del socio y sus datos para rellenar el formulario.
// Cada tarjeta ve SOLO sus reservas (D1 no tiene RLS: el filtro por dueño se hace aquí). Al crear la tarjeta no se comprueba
// que el teléfono ni el email sean suyos, así que con uno solo no basta: si no, se verían las reservas de otra persona.
//  · Email comprobado (entró alguna vez con el código que le llega al correo) → todas las hechas con ese email.
//  · Sin comprobar → solo las que coinciden en teléfono Y email.
import { json, dbListo, handle, HttpError } from './_lib.js';
import { tabla, hoyMadrid } from '../reservas/_comun.js';

const DIAS_HISTORIAL = 120;

async function emailComprobado(DB, socioId) {
  try { return !!(await DB.prepare('SELECT 1 AS si FROM accesos WHERE socio_id = ? AND usado = 1 LIMIT 1').bind(socioId).first()); }
  catch (e) { if (/no such table/i.test(String(e && e.message))) return false; throw e; } // la tabla se crea con el primer código
}

export const onRequestGet = handle(async ({ request, env }) => {
  const t = new URL(request.url).searchParams.get('t') || '';
  if (!/^[a-f0-9]{32}$/.test(t)) throw new HttpError(404, 'Tarjeta no encontrada.');
  const DB = await dbListo(env);
  const fila = await DB.prepare('SELECT id, nombre, telefono, email FROM socios WHERE token = ?').bind(t).first();
  if (!fila) throw new HttpError(404, 'Tarjeta no encontrada.');
  const { id, ...socio } = fila;
  const email = String(socio.email || '').trim().toLowerCase();
  const comprobado = await emailComprobado(DB, id);
  await tabla(DB);

  const hoy = hoyMadrid();
  const desde = new Date(Date.parse(hoy) - DIAS_HISTORIAL * 864e5).toISOString().slice(0, 10);
  const { results } = await DB.prepare(`SELECT id, fecha, hora, adultos, ninos, bebes, estado FROM reservas
    WHERE ? <> '' AND lower(trim(email)) = ? AND (? = 1 OR telefono = ?) AND fecha >= ?
    ORDER BY fecha DESC, hora DESC LIMIT 30`).bind(email, email, comprobado ? 1 : 0, socio.telefono, desde).all();

  const proximas = results.filter((r) => r.fecha >= hoy && ['pendiente', 'confirmada'].includes(r.estado)).reverse();
  const anteriores = results.filter((r) => !proximas.includes(r)).slice(0, 10);
  return json({ hoy, socio, proximas, anteriores });
});
