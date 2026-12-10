// Ticket de un pedido para la impresora térmica del local, en ESC/POS (no crea ninguna ruta).
// Lo sirve /api/impresora/cola al programa de Windows (web/impresora/hanaki-impresora.ps1),
// que lo manda tal cual a la impresora: sin Chrome ni ventanas de «Imprimir».
import { itemsDe, telBonito } from './_pedidos.js';

// Líneas del ticket: '-' = raya · { t: texto, c: centrado, g: doble tamaño, n: negrita }
const partir = (txt, w) => {
  const out = []; let l = '';
  for (const pal of String(txt).split(/\s+/).filter(Boolean)) {
    let x = pal;
    while (x.length > w) { if (l) { out.push(l); l = ''; } out.push(x.slice(0, w)); x = x.slice(w); }
    if (!l) l = x; else if (l.length + 1 + x.length <= w) l += ' ' + x; else { out.push(l); l = x; }
  }
  if (l) out.push(l);
  return out.length ? out : [''];
};
const num2 = (c) => (c / 100).toFixed(2).replace('.', ',');
const cuandoHecho = (creado) => {
  const d = new Date(String(creado || '').replace(' ', 'T') + 'Z');
  if (isNaN(d)) return '';
  const o = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${o.day}/${o.month} ${o.hour}:${o.minute}`;
};

export function ticketLineas(p, ancho = 48) {
  const dom = p.tipo === 'domicilio', L = [], mitad = Math.floor(ancho / 2), items = itemsDe(p);
  const fila = (izq, der, w = ancho) => izq + ' '.repeat(Math.max(1, w - izq.length - der.length)) + der;
  const texto = (t, o = {}) => partir(t, o.g ? mitad : ancho).forEach((x) => L.push({ t: x, ...o }));
  if (p.prueba) { texto('** PRUEBA **', { c: 1, g: 1, n: 1 }); texto('NO PREPARAR', { c: 1, g: 1, n: 1 }); L.push('-'); }
  if (['cancelado', 'rechazado'].includes(p.estado)) { texto('** ANULADO **', { c: 1, g: 1, n: 1 }); texto(p.estado === 'cancelado' ? 'Pedido cancelado' : 'Rechazado por el restaurante', { c: 1, n: 1 }); L.push('-'); }
  texto('HANAKI BARCELONA', { c: 1, n: 1 });
  texto(dom ? 'A DOMICILIO' : 'PARA RECOGER', { c: 1, g: 1, n: 1 });
  texto(`PEDIDO #${p.id}`, { c: 1, g: 1, n: 1 });
  L.push('-');
  texto((dom ? 'ENTREGA ' : 'RECOGIDA ') + (p.hora || 'YA'), { g: 1, n: 1 });
  if (!p.hora) texto('Lo antes posible', { n: 1 });
  const hecho = cuandoHecho(p.creado); if (hecho) texto('Pedido hecho: ' + hecho);
  L.push('-');
  texto(p.nombre, { n: 1 });
  texto('Tel: ' + telBonito(p.telefono));
  if (p.previos != null) texto(p.previos ? `Cliente habitual (${p.previos} ${p.previos === 1 ? 'pedido entregado' : 'pedidos entregados'})` : 'CLIENTE NUEVO', { n: p.previos ? 0 : 1 });
  if (dom) { texto(p.direccion || '', { n: 1 }); if (p.notas_dir) texto(p.notas_dir, { n: 1 }); texto(`${p.cp || ''} ${p.lugar || 'Salou'}`.trim(), { n: p.lugar && p.lugar !== 'Salou' ? 1 : 0 }); }
  L.push('-');
  for (const l of items) {
    const precio = num2(l.precio * l.uds), cab = `${l.uds} x `;
    const trozos = partir((l.num ? l.num + '. ' : '') + l.nombre, ancho - cab.length - precio.length - 1);
    trozos.forEach((x, i) => L.push({ t: i ? ' '.repeat(cab.length) + x : fila(cab + x, precio), n: 1 }));
    for (const d of l.detalle || []) partir('- ' + d, ancho - cab.length - 2).forEach((x, i) => L.push({ t: ' '.repeat(cab.length + (i ? 2 : 0)) + x, n: 1 }));
  }
  L.push('-');
  if (dom) { L.push({ t: fila('Subtotal', num2(p.subtotal)) }); L.push({ t: fila('Envio', p.envio ? num2(p.envio) : 'GRATIS') }); }
  else if (p.descuento) { L.push({ t: fila('Subtotal', num2(p.subtotal)) }); L.push({ t: fila('Dto. por recoger', '-' + num2(p.descuento)) }); }
  L.push({ t: fila('TOTAL', num2(p.total), mitad), g: 1, n: 1 });
  texto('PAGO: ' + (p.pago === 'tarjeta' ? 'TARJETA' + (dom ? ' (llevar datafono)' : '') : 'EFECTIVO'), { n: 1 });
  if (p.pago !== 'tarjeta' && p.cambio && p.cambio > p.total) texto(`Paga con ${num2(p.cambio)} - cambio ${num2(p.cambio - p.total)}`, { n: 1 });
  if (items.some((x) => x.alcohol)) { L.push('-'); texto('LLEVA ALCOHOL', { c: 1, g: 1, n: 1 }); texto('Pedir DNI al entregar: solo mayores de 18', { c: 1, n: 1 }); }
  if (p.comentarios) { L.push('-'); texto('NOTA: ' + p.comentarios, { n: 1 }); }
  return L;
}

// Solo caracteres que están en el mismo sitio en las tablas PC437 y PC850: salen bien en cualquier impresora de tickets
const CP = { 'Ç': 0x80, 'ü': 0x81, 'é': 0x82, 'â': 0x83, 'ä': 0x84, 'à': 0x85, 'ç': 0x87, 'ê': 0x88, 'ë': 0x89, 'è': 0x8A, 'ï': 0x8B, 'î': 0x8C, 'ì': 0x8D, 'Ä': 0x8E, 'É': 0x90, 'ô': 0x93, 'ö': 0x94, 'ò': 0x95, 'û': 0x96, 'ù': 0x97, 'Ö': 0x99, 'Ü': 0x9A, 'á': 0xA0, 'í': 0xA1, 'ó': 0xA2, 'ú': 0xA3, 'ñ': 0xA4, 'Ñ': 0xA5, 'ª': 0xA6, 'º': 0xA7, '¿': 0xA8, '¡': 0xAD };
export function codificar(txt) {
  const out = [];
  for (const ch of String(txt).replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/€/g, 'EUR').replace(/[·•]/g, '-').replace(/×/g, 'x')) {
    const c = ch.charCodeAt(0);
    if (c >= 0x20 && c < 0x7F) out.push(c);
    else if (CP[ch]) out.push(CP[ch]);
    else { const s = ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); if (s.length === 1 && s.charCodeAt(0) >= 0x20 && s.charCodeAt(0) < 0x7F) out.push(s.charCodeAt(0)); }
  }
  return out;
}

// Ticket en ESC/POS. ancho: 48 = papel de 80 mm · 32 = papel de 58 mm
export function ticketEscpos(p, ancho = 48) {
  const b = [0x1B, 0x40, 0x1C, 0x2E, 0x1B, 0x74, 0x02]; // reinicia · quita el modo chino · tabla PC850
  for (const l of ticketLineas(p, ancho)) {
    const o = l === '-' ? { t: '-'.repeat(ancho) } : l;
    b.push(0x1B, 0x61, o.c ? 1 : 0, 0x1B, 0x45, o.n ? 1 : 0, 0x1D, 0x21, o.g ? 0x11 : 0x00, ...codificar(o.t), 0x0A);
  }
  b.push(0x1D, 0x21, 0x00, 0x1B, 0x45, 0x00, 0x1B, 0x61, 0x00, 0x1B, 0x64, 0x04, 0x1D, 0x56, 0x42, 0x00); // avanza y corta
  return new Uint8Array(b);
}
export const base64 = (bytes) => { let s = ''; for (const x of bytes) s += String.fromCharCode(x); return btoa(s); };
