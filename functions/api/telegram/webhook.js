// POST /api/telegram/webhook — lo llama Telegram cuando alguien pulsa ✅ Aceptar / ❌ Rechazar en un aviso de reserva
// o cuando alguien RESPONDE a un aviso de reserva o pedido (la respuesta le llega al cliente por email, ver _respuestas.js)
// · Exige la cabecera X-Telegram-Bot-Api-Secret-Token = TELEGRAM_WEBHOOK_SECRET (si no, 403).
// · Solo valen los botones pulsados en el grupo configurado (TELEGRAM_CHAT_ID) o por el personal (TELEGRAM_STAFF_IDS, opcional).
// · Solo cambia reservas pendientes. Al pulsar: estado en la base de datos (el mismo del panel), email al cliente
//   y el mensaje se edita con «✅ ACEPTADA · nombre» o «❌ RECHAZADA · nombre» y un botón ↩️ Deshacer.
// · ↩️ Deshacer (por si se pulsa sin querer): la reserva vuelve a pendiente y reaparecen ✅ Aceptar / ❌ Rechazar.
// · Siempre responde 200 a Telegram (aunque falle algo dentro), para que no reintente en bucle.
import { db, tabla, HttpError } from '../reservas/_comun.js';
import { cambiarEstado } from '../reservas/_estado.js';
import { tg, textoReserva, botones, mismoSecreto } from '../reservas/_telegram.js';
import { respuestaCliente } from './_respuestas.js';
import { cambiarEstado as estadoPedido, textoTelegram as textoPedido, botonesTelegram as botonesPedido, avisarCliente } from '../pedidos/_pedidos.js';

const vale = () => new Response('ok', { status: 200 });
const lista = (v) => String(v || '').split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nombreDe = (f = {}) => [f.first_name, f.last_name].filter(Boolean).join(' ').trim() || (f.username ? '@' + f.username : 'personal');
const PIE = { confirmada: '✅ <b>ACEPTADA</b>', cancelada: '❌ <b>RECHAZADA</b>', llego: '🙌 <b>HA LLEGADO</b>', no_vino: '👻 <b>NO VINO</b>' };

export async function onRequestPost(ctx) {
  const { request, env } = ctx;
  if (!mismoSecreto(request.headers.get('X-Telegram-Bot-Api-Secret-Token'), env.TELEGRAM_WEBHOOK_SECRET)) return new Response('Forbidden', { status: 403 });
  let u;
  try { u = await request.json(); } catch { return vale(); }
  if (u && u.message && u.message.reply_to_message) { // respuesta a un aviso → email al cliente
    try { await mensaje(ctx, u.message); }
    catch (e) { console.error('telegram respuesta:', e && e.message); }
    return vale();
  }
  const cq = u && u.callback_query;
  if (!cq) return vale(); // solo interesan los botones y las respuestas
  try { await boton(ctx, cq); }
  catch (e) { console.error('telegram webhook:', e && e.message); }
  return vale();
}

// Alguien del grupo responde a un aviso de reserva o pedido: lo que escribe le llega al cliente por email
async function mensaje(ctx, msg) {
  const { env } = ctx;
  const chat = String(msg.chat && msg.chat.id);
  const ok = lista(env.TELEGRAM_CHAT_ID).includes(chat) || lista(env.TELEGRAM_PEDIDOS_CHAT_ID).includes(chat) || lista(env.TELEGRAM_STAFF_IDS).includes(String(msg.from && msg.from.id));
  if (!ok) return;
  const txt = await respuestaCliente(env, db(env), msg, nombreDe(msg.from));
  if (txt) await tg(env, 'sendMessage', { chat_id: msg.chat.id, text: txt, parse_mode: 'HTML', reply_parameters: { message_id: msg.message_id, allow_sending_without_reply: true } });
}

async function boton(ctx, cq) {
  const { request, env } = ctx;
  const responder = (text, alerta = false) => tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text, show_alert: alerta }).catch((e) => console.error(e.message));
  const chat = cq.message && cq.message.chat ? String(cq.message.chat.id) : '';
  const ok = lista(env.TELEGRAM_CHAT_ID).includes(chat) || lista(env.TELEGRAM_PEDIDOS_CHAT_ID).includes(chat) || lista(env.TELEGRAM_STAFF_IDS).includes(String(cq.from && cq.from.id));
  const mp = /^(pa|pr|pc|pe):(\d+)(?::(\d+))?$/.exec(String(cq.data || ''));
  if (mp) return ok ? botonPedido(ctx, cq, mp, responder) : responder('No autorizado', true);
  const m = /^(ok|no|un):(\d+)$/.exec(String(cq.data || ''));
  if (!m) return responder('Botón no válido');
  if (!ok) return responder('No autorizado', true);

  const DB = db(env);
  await tabla(DB);
  if (m[1] === 'un') return deshacer(ctx, cq, DB, Number(m[2]), responder);
  const estado = m[1] === 'ok' ? 'confirmada' : 'cancelada';
  const quien = nombreDe(cq.from);
  let res;
  try {
    res = await cambiarEstado({ env, DB, base: new URL(request.url).origin, waitUntil: (p) => ctx.waitUntil(p) }, Number(m[2]), estado, { soloPendiente: true, rechazo: estado === 'cancelada' });
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return responder('No encuentro esa reserva', true);
    await responder('Error: hazlo desde el panel', true);
    throw e;
  }
  const r = res.reserva;

  // Editar el mensaje pulsado: mismo texto + quién lo gestionó, y el botón ↩️ Deshacer
  if (cq.message) {
    const pie = res.ya ? `${PIE[r.estado] || r.estado.toUpperCase()} · ya estaba gestionada` : `${PIE[estado]} · ${esc(quien)}`;
    await tg(env, 'editMessageText', {
      chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML',
      text: textoReserva(r).trim() + '\n\n' + pie, reply_markup: res.ya ? { inline_keyboard: [] } : DESHACER(r),
    }).catch((e) => { if (!/not modified/i.test(e.descripcion || '')) console.error(e.message); });
  }
  if (res.ya) return responder(r.estado === 'confirmada' ? 'Ya estaba aceptada' : 'Ya estaba gestionada desde el panel');
  const em = res.email === true ? ' · email enviado' : res.email === 'error' ? ' · ⚠️ no se pudo enviar el email' : !r.email ? ' · sin email' : '';
  return responder((estado === 'confirmada' ? '✅ Aceptada' : '❌ Rechazada') + em, res.email === 'error');
}

// ↩️ Deshacer: una reserva aceptada o rechazada desde Telegram vuelve a pendiente, con sus botones de nuevo.
// No se manda ningún email al deshacer; al volver a aceptar o rechazar, el cliente recibe el email que toque.
const DESHACER = (r) => ({ inline_keyboard: [[{ text: '↩️ Deshacer', callback_data: `un:${r.id}` }]] });
async function deshacer(ctx, cq, DB, id, responder) {
  const { request, env } = ctx;
  let res;
  try {
    res = await cambiarEstado({ env, DB, base: new URL(request.url).origin, waitUntil: (p) => ctx.waitUntil(p) }, id, 'pendiente', { soloDesde: ['confirmada', 'cancelada'] });
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return responder('No encuentro esa reserva', true);
    await responder('Error: hazlo desde el panel', true);
    throw e;
  }
  const r = res.reserva;
  const pendiente = r.estado === 'pendiente';
  if (cq.message) {
    const pie = pendiente ? `↩️ <b>DESHECHO</b> · ${esc(nombreDe(cq.from))} · vuelve a estar pendiente` : `${PIE[r.estado] || esc(r.estado.toUpperCase())} · gestionada desde el panel`;
    await tg(env, 'editMessageText', {
      chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML',
      text: textoReserva(r).trim() + '\n\n' + pie, reply_markup: pendiente ? botones(r) : { inline_keyboard: [] },
    }).catch((e) => { if (!/not modified/i.test(e.descripcion || '')) console.error(e.message); });
  }
  if (res.ya) return responder(pendiente ? 'Ya estaba pendiente' : 'No se puede deshacer: cambió desde el panel', !pendiente);
  return responder('↩️ Deshecho: vuelve a estar pendiente' + (r.email ? ' · al cliente ya le llegó el email anterior' : ''), !!r.email);
}

// Botones de pedidos para recoger: pa:<id>:<min> aceptar · pr:<id> rechazar · pc:<id> listo · pe:<id> entregado
const ACCION = { pa: 'aceptado', pr: 'rechazado', pc: 'en_camino', pe: 'entregado' };
const RESPUESTA = { aceptado: '✅ Aceptado', rechazado: '❌ Rechazado', en_camino: '📦 Listo para recoger', entregado: '✔️ Entregado' };
async function botonPedido(ctx, cq, m, responder) {
  const { env } = ctx;
  const estado = ACCION[m[1]];
  let res;
  try { res = await estadoPedido(db(env), Number(m[2]), estado, { minutos: m[3], motivo: estado === 'rechazado' ? 'desde Telegram' : null }); }
  catch (e) {
    if (e instanceof HttpError && e.status === 404) return responder('No encuentro ese pedido', true);
    await responder('Error: hazlo desde el panel', true); throw e;
  }
  const p = { ...res.pedido, _quien: res.ya ? 'ya estaba gestionado' : nombreDe(cq.from) };
  if (cq.message) {
    await tg(env, 'editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, parse_mode: 'HTML', text: textoPedido(p).trim(), reply_markup: botonesPedido(p) })
      .catch((e) => { if (!/not modified/i.test(e.descripcion || '')) console.error(e.message); });
  }
  if (res.ya) return responder('Ya estaba gestionado');
  ctx.waitUntil(avisarCliente(env, res.pedido, new URL(ctx.request.url).origin)); // email al cliente
  return responder(RESPUESTA[estado] + (estado === 'aceptado' ? ` · ${p.minutos} min` : ''));
}
