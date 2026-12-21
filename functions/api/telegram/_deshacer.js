// Botón ↩️ Deshacer en los avisos de reserva ANTERIORES al botón (no crea ninguna ruta).
// Yeray, 21-12-2026: «si sin querer le doy a rechazar, que me deje volver atrás» · «los antiguos».
// Una sola vez: a los avisos ya aceptados o rechazados de reservas de hoy en adelante se les añade el botón.
// Solo se puede con los avisos guardados en tg_mensajes (desde el 18-12-2026). Nunca lanza.
import { db, tabla } from '../reservas/_comun.js';
import { tablasRespuestas } from './_respuestas.js';

let hecho = false;
export async function deshacerEnAntiguos(env, tg) {
  if (hecho) return;
  hecho = true;
  try {
    if (!String(env.TELEGRAM_BOT_TOKEN || '').trim()) return;
    const DB = db(env);
    await tabla(DB);
    await tablasRespuestas(DB);
    await DB.prepare('CREATE TABLE IF NOT EXISTS tg_hecho (clave TEXT PRIMARY KEY, creado TEXT NOT NULL DEFAULT (datetime(\'now\')))').run();
    const primera = await DB.prepare("INSERT OR IGNORE INTO tg_hecho (clave) VALUES ('deshacer-antiguos')").run();
    if (!primera.meta || !primera.meta.changes) return; // ya se hizo
    // el último aviso de cada reserva en cada chat; por_cliente = 0: la gestionó el personal, no la canceló el cliente
    const { results } = await DB.prepare(`SELECT m.chat_id, MAX(m.message_id) AS message_id, r.id
      FROM tg_mensajes m JOIN reservas r ON r.id = m.ref
      WHERE m.tipo = 'reserva' AND r.estado IN ('confirmada', 'cancelada') AND r.por_cliente = 0 AND r.fecha >= date('now', '-1 day')
      GROUP BY m.chat_id, r.id ORDER BY r.id DESC LIMIT 60`).all();
    for (const f of results || []) {
      await tg(env, 'editMessageReplyMarkup', { chat_id: f.chat_id, message_id: f.message_id, reply_markup: { inline_keyboard: [[{ text: '↩️ Deshacer', callback_data: `un:${f.id}` }]] } })
        .catch((e) => { if (!/not modified/i.test(e.descripcion || '')) console.error('deshacer antiguos:', e.message); });
    }
  } catch (e) { console.error('deshacer antiguos:', e && e.message); }
}
