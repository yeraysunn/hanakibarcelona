// POST /api/pedidos/crear — pedido para recoger (nombre, móvil, email; sin verificación).
// El total se recalcula aquí con los precios de _catalogo.js. Pago al recibir: efectivo o tarjeta (datáfono).
// Aviso al local por Telegram (marca cliente nuevo / habitual) y email «Hemos recibido tu pedido» al cliente.
import { limitar, comprobarTurnstile } from '../_seguridad.js';
import { json, db, handle, body, HttpError, nuevoToken, alcoholPermitido, HORA_LIMITE_ALCOHOL, normalizarTelefono, tablas, ajustes, horario, calcular, avisarTelegram, avisarCliente, previos, hoyMadrid, MAX_PENDIENTES, euros } from './_pedidos.js';

export const onRequestPost = handle(async (ctx) => {
  const { request, env } = ctx;
  const d = await body(request);
  if (d.web) return json({ ok: true });
  const DB = db(env); await tablas(DB);
  await comprobarTurnstile(env, request, d.ts);
  await limitar(env, DB, request, 'pedido', 6, 3600, { mensaje: 'Has enviado muchos pedidos seguidos. Si necesitas otro, llámanos al 931 94 22 61.' });
  const aj = await ajustes(DB);

  const limpio = (v, n) => String(v || '').trim().replace(/\s+/g, ' ').slice(0, n);
  const h = horario(aj);
  if (!h.abierta) throw new HttpError(409, h.motivo);
  const nombre = limpio(d.nombre, 60);
  if (nombre.length < 2) throw new HttpError(400, 'Escribe tu nombre.');
  const tel = normalizarTelefono(d.telefono);
  if (!tel) throw new HttpError(400, 'Escribe un teléfono válido.');
  const email = String(d.email || '').trim().toLowerCase().slice(0, 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'Escribe un email válido.');
  let hora = null;
  if (d.hora) { hora = String(d.hora); if (!h.horas.includes(hora)) throw new HttpError(400, 'Esa hora ya no está disponible. Elige otra.'); }
  else if (!h.asap) throw new HttpError(400, 'Ahora estamos cerrados: elige una hora para más tarde.');
  const pago = d.pago === 'tarjeta' ? 'tarjeta' : 'efectivo';
  const { items, subtotal, descuento, envio, total, alcohol } = calcular(d.items, aj);
  if (alcohol) {
    if (!alcoholPermitido(hora)) throw new HttpError(400, `Las bebidas con alcohol solo se venden para recoger antes de las ${HORA_LIMITE_ALCOHOL}. Quítalas del pedido o elige una hora anterior.`);
    if (!d.mayor18) throw new HttpError(400, 'Tu pedido lleva alcohol: confirma que eres mayor de 18 años. Te pediremos el DNI al recogerlo.');
  }
  let cambio = null;
  if (pago === 'efectivo' && d.cambio) {
    cambio = Math.round(Number(d.cambio) * 100);
    if (!Number.isFinite(cambio) || cambio < total || cambio > 50000) throw new HttpError(400, `Indica con cuánto pagas (mínimo ${euros(total)}) o déjalo vacío si pagas justo.`);
  }
  if (!d.privacidad) throw new HttpError(400, 'Tienes que aceptar las condiciones de venta y la política de privacidad.');
  const { n } = await DB.prepare(`SELECT COUNT(*) n FROM pedidos WHERE telefono = ? AND estado = 'pendiente'`).bind(tel).first();
  if (n >= MAX_PENDIENTES) throw new HttpError(429, 'Ya tienes pedidos esperando confirmación. Llámanos al 931 94 22 61.');

  const p = await DB.prepare(`INSERT INTO pedidos (token, tipo, nombre, telefono, email, previos, hora, pago, cambio, items, subtotal, descuento, envio, total, comentarios, ip, fecha)
    VALUES (?, 'recoger', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`)
    .bind(nuevoToken(), nombre, tel, email, await previos(DB, tel), hora, pago, cambio, JSON.stringify(items), subtotal, descuento, envio, total,
      limpio(d.comentarios, 300) || null, request.headers.get('cf-connecting-ip') || '', hoyMadrid()).first();
  ctx.waitUntil(avisarTelegram(env, DB, p));
  ctx.waitUntil(avisarCliente(env, p, new URL(request.url).origin));
  return json({ ok: true, token: p.token, id: p.id }, 201);
});
