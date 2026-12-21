// Responder al cliente desde Telegram (no crea ninguna ruta)
// Yeray, 18-12-2026: «que se pueda responder los comentarios que ponen observaciones desde Telegram».
// En el grupo, alguien del personal RESPONDE (deslizar / «Responder») al aviso de una reserva o de un pedido
// y lo que escribe le llega al cliente por email. El bot contesta en el hilo si se envió o no.
// · Reservas: el id del mensaje se guarda en tg_mensajes al avisar; si no está (avisos antiguos), se busca por el teléfono del texto.
// · Pedidos: el texto lleva «Nº <id>».
import { enviarEmail, escapar, normalizarTelefono } from '../fidelidad/_lib.js';
import { fechaLarga, personasTexto } from '../reservas/_comun.js';

let listo = false;
export async function tablasRespuestas(DB) {
  if (listo) return;
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS tg_mensajes (
      chat_id TEXT NOT NULL, message_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,                 -- reserva | pedido
      ref INTEGER NOT NULL,               -- id de la reserva o del pedido
      creado TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (chat_id, message_id))`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS respuestas_telegram (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL, ref INTEGER NOT NULL,
      texto TEXT NOT NULL, quien TEXT,
      email INTEGER NOT NULL DEFAULT 0,   -- 1 = enviado
      creado TEXT NOT NULL DEFAULT (datetime('now')))`),
  ]);
  listo = true;
}

// Guarda qué reserva o pedido es cada aviso de Telegram. Nunca lanza.
export async function guardarMensaje(DB, chat_id, message_id, tipo, ref) {
  try {
    await tablasRespuestas(DB);
    await DB.prepare('INSERT OR REPLACE INTO tg_mensajes (chat_id, message_id, tipo, ref) VALUES (?, ?, ?, ?)').bind(String(chat_id), Number(message_id), tipo, Number(ref)).run();
  } catch (e) { console.error('tg_mensajes:', e && e.message); }
}

// Línea que se añade a los avisos con comentarios
export function pistaResponder(x) {
  if (!x.comentarios) return '';
  return x.email ? '↩️ <i>Para contestarle, responde a este mensaje: le llega por email.</i>\n' : '📵 <i>No dejó email: para contestarle, llámale.</i>\n';
}

// ¿A qué reserva o pedido responde este mensaje?
async function buscar(DB, msg) {
  const orig = msg.reply_to_message;
  const fila = await DB.prepare('SELECT tipo, ref FROM tg_mensajes WHERE chat_id = ? AND message_id = ?').bind(String(msg.chat.id), orig.message_id).first();
  const texto = String(orig.text || '');
  if (fila && fila.tipo === 'pedido' || (!fila && /PEDIDO (PARA RECOGER|A DOMICILIO)/.test(texto))) {
    const id = fila ? fila.ref : Number((/Nº\s*(\d+)/.exec(texto) || [])[1]);
    const p = id ? await DB.prepare('SELECT * FROM pedidos WHERE id = ?').bind(id).first() : null;
    return p ? { tipo: 'pedido', x: p } : null;
  }
  if (fila) {
    const r = await DB.prepare('SELECT * FROM reservas WHERE id = ?').bind(fila.ref).first();
    return r ? { tipo: 'reserva', x: r } : null;
  }
  // aviso de reserva anterior a esta función: por el teléfono del texto (la más reciente)
  const tel = normalizarTelefono((/Teléfono:\s*([+\d][\d\s]+)/.exec(texto) || [])[1] || '');
  if (!/reserva/i.test(texto) || !tel) return null;
  const r = await DB.prepare('SELECT * FROM reservas WHERE telefono = ? ORDER BY id DESC LIMIT 1').bind(tel).first();
  return r ? { tipo: 'reserva', x: r } : null;
}

function emailRespuesta(tipo, x, texto) {
  const asunto = tipo === 'pedido' ? `Hanaki te responde · pedido Nº ${x.id}` : `Hanaki te responde · reserva del ${fechaLarga(x.fecha)}, ${x.hora}`;
  const sobre = tipo === 'pedido' ? `tu pedido Nº ${x.id}` : `tu reserva del ${fechaLarga(x.fecha)} a las ${x.hora} (${personasTexto(x)})`;
  const cita = x.comentarios ? `<p style="font-size:13px;line-height:1.6;margin:0 0 6px;color:#8F887E">Tu comentario:</p>
    <p style="font-size:14px;line-height:1.6;margin:0 0 20px;padding:10px 14px;border-left:2px solid #6b5a3a;color:#BDB7AE;font-style:italic">${escapar(x.comentarios)}</p>` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#0A0A0A;font-family:Helvetica,Arial,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:36px 24px;color:#BDB7AE">
    <div style="font-family:Georgia,serif;font-size:22px;letter-spacing:.3em;color:#F2EEE8">HANAKI</div>
    <div style="font-size:11px;letter-spacing:.26em;color:#C9A45C;margin-top:4px">${tipo === 'pedido' ? 'PEDIDOS' : 'RESERVAS'}</div>
    <h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;color:#F2EEE8;margin:28px 0 10px">Te respondemos</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 20px">Hola ${escapar(x.nombre)}, sobre ${escapar(sobre)}:</p>
    ${cita}
    <p style="font-size:16px;line-height:1.6;margin:0 0 20px;padding:16px;background:#141414;border:1px solid #6b5a3a;color:#F2EEE8;white-space:pre-line">${escapar(texto)}</p>
    <p style="font-size:13px;line-height:1.6;margin:22px 0 0">Hanaki Sushi · Carrer de Joan Güell, 212 · Les Corts, Barcelona<br>Teléfono: 931 94 22 61</p>
  </div></body></html>`;
  const plano = `Hola ${x.nombre}, sobre ${sobre}:\n\n${texto}\n\nHanaki Sushi, Carrer de Joan Güell 212. Tel. 931 94 22 61`;
  return { asunto, html, texto: plano };
}

// Mensaje del grupo (update.message). Solo actúa si responde a un aviso del bot. Devuelve el texto para contestar en el hilo, o null.
export async function respuestaCliente(env, DB, msg, quien) {
  const orig = msg.reply_to_message;
  const botId = String(env.TELEGRAM_BOT_TOKEN || '').split(':')[0];
  if (!orig || !orig.from || String(orig.from.id) !== botId) return null; // no responde a un aviso del bot
  const texto = String(msg.text || '').trim();
  if (!texto) return '⚠️ Solo se puede contestar con texto.';
  if (texto.startsWith('/')) return null;
  await tablasRespuestas(DB);
  const h = await buscar(DB, msg);
  if (!h) return null; // p. ej. responde a una respuesta del bot
  const { tipo, x } = h;
  const nombre = escapar(x.nombre);
  if (!x.email) return `📵 ${nombre} no dejó email. Llámale al ${escapar(x.telefono)}.`;
  let ok = false;
  try {
    const m = emailRespuesta(tipo, x, texto.slice(0, 2000));
    ok = await enviarEmail(env, { para: x.email, asunto: m.asunto, html: m.html, texto: m.texto,
      de: tipo === 'pedido' ? 'Hanaki Sushi <pedidos@hanakisushi.com>' : 'Hanaki Sushi <reservas@hanakisushi.com>',
      responder: env.EMAIL_RESPUESTAS || undefined, idem: `hanaki-tg-${msg.chat.id}-${msg.message_id}` });
  } catch (e) { console.error('respuesta email:', e && e.message); }
  await DB.prepare('INSERT INTO respuestas_telegram (tipo, ref, texto, quien, email) VALUES (?, ?, ?, ?, ?)').bind(tipo, x.id, texto.slice(0, 2000), quien, ok ? 1 : 0).run().catch(() => {});
  return ok ? `✉️ Respuesta enviada a ${nombre} por email.` : `⚠️ No se pudo enviar el email a ${nombre}. Llámale al ${escapar(x.telefono)}.`;
}

// El webhook tiene que recibir también los mensajes (antes solo botones). Si el webhook es de esta web y le falta, lo añade. Nunca lanza.
let revisado = false;
export async function asegurarMensajes(env, tg) {
  if (revisado || !env.TELEGRAM_WEBHOOK_SECRET) return;
  try {
    const info = await tg(env, 'getWebhookInfo', {});
    revisado = true;
    if (!info.url || !/\/api\/telegram\/webhook$/.test(info.url)) return; // no conectado o es de otra web
    const host = new URL(info.url).hostname.replace(/^www\./, '');
    if (host !== 'hanakisushi.com' && !host.endsWith('.pages.dev')) return;
    if ((info.allowed_updates || []).includes('message')) return;
    await tg(env, 'setWebhook', { url: info.url, secret_token: String(env.TELEGRAM_WEBHOOK_SECRET).trim(), allowed_updates: ['callback_query', 'message'] });
  } catch (e) { console.error('asegurarMensajes:', e && e.message); }
}
