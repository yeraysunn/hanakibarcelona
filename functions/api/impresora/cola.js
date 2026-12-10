// Cola de la impresora de tickets. La consulta el programa del ordenador del local
// (web/impresora/hanaki-impresora.ps1), que manda cada ticket tal cual a la impresora.
// Se protege con la clave IMPRESORA_KEY (secreto de Cloudflare Pages; sin ella responde 503).
//
// GET  /api/impresora/cola         (cabecera x-impresora-key) → tickets pendientes en ESC/POS (base64)
//      ?ancho=48|42|32  columnas del papel (48 = 80 mm · 32 = 58 mm)   ?prueba=1  ticket de prueba
// POST /api/impresora/cola {id}    (cabecera x-impresora-key) → ese ticket ya ha salido
import { json, db, handle, body, tablas, hoyMadrid, horaMadrid } from '../pedidos/_pedidos.js';
import { ticketEscpos, base64 } from '../pedidos/_ticket.js';

function autorizado(request, env) {
  const clave = String(env.IMPRESORA_KEY || '').trim();
  const dada = String(request.headers.get('x-impresora-key') || '').trim();
  if (clave.length < 12 || dada.length !== clave.length) return false;
  let x = 0; for (let i = 0; i < clave.length; i++) x |= clave.charCodeAt(i) ^ dada.charCodeAt(i);
  return x === 0;
}
const no = (env) => json({ ok: false, error: env.IMPRESORA_KEY ? 'Clave de impresora incorrecta.' : 'Falta configurar IMPRESORA_KEY en Cloudflare.' }, env.IMPRESORA_KEY ? 403 : 503);
const ahoraSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

const PRUEBA = {
  id: 0, prueba: 1, tipo: 'recoger', estado: 'pendiente', hora: '14:30', nombre: 'Prueba de impresora', telefono: '+34600000000', previos: null,
  pago: 'efectivo', cambio: 5000,
  comentarios: 'Si lees esto con la ñ y los acentos bien (á é í ó ú), la impresora está lista.',
  items: JSON.stringify([{ num: '86', nombre: 'Uramaki de salmón y aguacate', precio: 450, uds: 2 }, { num: '2', nombre: 'Ramen de ternera', precio: 680, uds: 1 }, { num: '200', nombre: 'Mochi de té', precio: 550, uds: 1 }]),
  subtotal: 2130, envio: 0, total: 2130,
};

export const onRequestGet = handle(async ({ request, env }) => {
  if (!autorizado(request, env)) return no(env);
  const q = new URL(request.url).searchParams;
  const ancho = [32, 42, 48].includes(parseInt(q.get('ancho'), 10)) ? parseInt(q.get('ancho'), 10) : 48;
  if (q.get('prueba') === '1') return json({ ok: true, espera: 5, tickets: [{ id: 0, escpos: base64(ticketEscpos({ ...PRUEBA, creado: ahoraSql() }, ancho)) }] });

  const DB = db(env); await tablas(DB);
  const ayer = new Date(Date.parse(hoyMadrid() + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
  const [cola] = await DB.batch([
    // Solo de hoy y de ayer: si el ordenador estuvo apagado días no escupe pedidos viejos
    DB.prepare('SELECT * FROM pedidos WHERE ticket IS NULL AND fecha >= ? ORDER BY id LIMIT 10').bind(ayer),
    // Latido para el panel («impresora conectada»). Como mucho una escritura cada 30 s.
    DB.prepare(`INSERT INTO pedidos_ajustes (clave, valor) VALUES ('impresora_visto', datetime('now')) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor WHERE pedidos_ajustes.valor < datetime('now', '-30 seconds')`),
  ]);
  // Durante el servicio (y un rato antes) se pregunta cada 5 s; con el local cerrado, cada 30 s
  const [h, m] = horaMadrid().split(':').map(Number), min = h * 60 + m;
  const servicio = (min >= 11 * 60 + 30 && min <= 17 * 60) || min >= 18 * 60 + 30;
  return json({ ok: true, espera: servicio ? 5 : 30, tickets: cola.results.map((p) => ({ id: p.id, escpos: base64(ticketEscpos(p, ancho)) })) });
});

export const onRequestPost = handle(async ({ request, env }) => {
  if (!autorizado(request, env)) return no(env);
  const d = await body(request);
  const id = parseInt(d && d.id, 10);
  if (!id) return json({ ok: true }); // el ticket de prueba (id 0) no se apunta
  const DB = db(env); await tablas(DB);
  await DB.prepare(`UPDATE pedidos SET ticket = datetime('now') WHERE id = ? AND ticket IS NULL`).bind(id).run();
  return json({ ok: true });
});
