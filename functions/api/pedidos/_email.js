// Email al cliente de cada paso del pedido (no crea ninguna ruta).
// Los emails no admiten las tipografías de la marca ni SVG: titulares, logo e iconos son imágenes de /assets/email/
// con el fondo ya pintado, para que se vean igual cuando el móvil invierte los colores en modo oscuro.
import { escapar } from '../fidelidad/_lib.js';
import { POR_ID } from './_catalogo.js';
import { FOTOS_EMAIL } from './_email_fotos.js';

const DIRECCION = 'Carrer de Joan Güell, 212 · 08028 Barcelona';
const MAPA = 'https://www.google.com/maps/dir/?api=1&amp;destination=Carrer+de+Joan+G%C3%BCell+212+08028+Barcelona';
const F = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif";
const euros = (c) => (c / 100).toFixed(2).replace('.', ',') + ' €';

const ASUNTO = {
  pendiente: 'Hemos recibido tu pedido', aceptado: 'Tu pedido está aceptado', en_camino: 'Tu pedido está listo para recoger',
  rechazado: 'No podemos atender tu pedido', cancelado: 'Tu pedido se ha cancelado',
};
export const tieneEmail = (estado) => !!ASUNTO[estado];
const ICONO = { pendiente: 'ticket', aceptado: 'wok', en_camino: 'bolsa', rechazado: 'plato', cancelado: 'plato' };
const PASOS = [['ticket', 'Recibido'], ['wok', 'En cocina'], ['bolsa', 'Listo']];
const PASO_DE = { pendiente: 0, aceptado: 1, en_camino: 2 };

function horaLista(p) {
  if (!p.aceptado || !p.minutos) return p.hora || '';
  const t = new Date(Date.parse(p.aceptado.replace(' ', 'T') + 'Z') + p.minutos * 60000);
  const h = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).format(t);
  return p.hora && p.hora > h ? p.hora : h;
}

export function emailPedido(p, base) {
  const img = `${base}/assets/email`, titulo = ASUNTO[p.estado], lista = horaLista(p), paso = PASO_DE[p.estado], activo = paso !== undefined;
  const enlace = `${base}/pedir/pedido?t=${p.token}`;
  let items = []; try { items = JSON.parse(p.items); } catch {}
  const motivo = p.motivo && p.motivo !== 'desde Telegram' ? ` Motivo: ${escapar(p.motivo)}.` : '';
  const intro = {
    pendiente: 'gracias por tu pedido. Lo estamos revisando y te avisaremos por email en cuanto lo aceptemos.',
    aceptado: 'tu pedido ya está en cocina.',
    en_camino: 'tu pedido te está esperando. Ya puedes pasar a recogerlo.',
    rechazado: `lo sentimos mucho: ahora mismo no podemos atender tu pedido. No se te ha cobrado nada.${motivo} Si quieres, llámanos al 931 94 22 61.`,
    cancelado: 'tu pedido se ha cancelado. Si crees que es un error, llámanos al 931 94 22 61.',
  }[p.estado];

  const pasos = !activo ? '' : `<tr><td style="padding:26px 12px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${PASOS.map(([ic, t], i) => `
      <td width="33%" align="center" style="${F};font-size:13px;line-height:18px;font-weight:${i === paso ? 'bold' : 'normal'};color:${i === paso ? '#C93A24' : i < paso ? '#0A0A0A' : '#8A8378'}">
        <img src="${img}/${ic}${i > paso ? '-off' : ''}.png" width="52" height="52" alt="" style="display:block;margin:0 auto 8px;border:0">
        <div style="height:4px;border-radius:4px;margin:0 5px 8px;background:${i <= paso ? '#E0452E' : '#DDD5C8'};font-size:0;line-height:0">&nbsp;</div>${t}</td>`).join('')}</tr></table></td></tr>`;

  const foto = (x) => { const f = ((POR_ID[x.id] || {}).foto || '').replace(/^\/assets\//, '').replace(/\.\w+$/, ''); return FOTOS_EMAIL.has(f) ? `${img}/${f}.jpg` : `${img}/bolsa.png`; };
  const filas = items.map((x, i) => { const raya = i < items.length - 1 ? 'border-bottom:1px solid #EAE3D8;' : ''; return `<tr>
      <td width="64" style="padding:10px 0;${raya}"><img src="${foto(x)}" width="64" height="64" alt="" style="display:block;border:0;border-radius:12px"></td>
      <td style="padding:10px 12px;${raya}${F};font-size:16px;line-height:21px;color:#0A0A0A"><b style="color:#C93A24">${x.uds} ×</b> <b>${escapar(x.nombre)}</b>${(x.detalle || []).map((d) => `<br><span style="color:#6B655C;font-size:13px">${escapar(d)}</span>`).join('')}</td>
      <td align="right" style="padding:10px 0;${raya}${F};font-size:16px;color:#0A0A0A;white-space:nowrap">${euros(x.precio * x.uds)}</td></tr>`; }).join('');

  const dato = (ic, etiqueta, texto, ultimo) => `<tr>
      <td width="48" style="padding:12px 0;${ultimo ? '' : 'border-bottom:1px solid #EAE3D8'}"><img src="${img}/${ic}.png" width="48" height="48" alt="" style="display:block;border:0"></td>
      <td style="padding:12px 0 12px 14px;${ultimo ? '' : 'border-bottom:1px solid #EAE3D8;'}${F};font-size:16px;line-height:22px;color:#0A0A0A"><span style="font-size:13px;color:#6B655C">${etiqueta}</span><br>${texto}</td></tr>`;
  const cuando = p.estado === 'en_camino' ? '<b>Ya está listo</b>' : p.estado === 'aceptado' ? `<b>Sobre las ${lista}</b>` : `<b>${p.hora ? 'A las ' + p.hora : 'Lo antes posible'}</b>`;
  const pago = p.pago === 'tarjeta' ? '<b>Con tarjeta</b>, al recoger' : '<b>En efectivo</b>, al recoger';
  const datos = !activo ? '' : `<tr><td style="padding:22px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:18px"><tr><td style="padding:6px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${dato('reloj', 'Recogida', cuando)}
      ${dato('mapa', 'Dónde', `<a href="${MAPA}" style="color:#0A0A0A;text-decoration:none"><b>Carrer de Joan Güell, 212</b><br><span style="color:#C93A24;text-decoration:underline">Cómo llegar</span></a>`)}
      ${dato(p.pago === 'tarjeta' ? 'tarjeta' : 'monedas', 'Pago', pago, true)}
    </table></td></tr></table></td></tr>`;

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${titulo}</title></head>
<body style="margin:0;padding:0;background:#E7E1D6">
<div style="display:none;max-height:0;overflow:hidden;color:#E7E1D6">Pedido nº ${p.id} · ${euros(p.total)} · ${p.estado === 'aceptado' ? `listo sobre las ${lista}` : 'para recoger en Joan Güell, 212'}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E7E1D6"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#F3EFE8;border-radius:24px;overflow:hidden">
  <tr><td align="center" style="background:#0A0A0A;padding:26px 20px 34px">
    <img src="${img}/logo.png" width="120" alt="HANAKI" style="display:block;margin:0 auto 22px;border:0;color:#F3EFE8;${F};font-size:24px">
    <img src="${img}/${ICONO[p.estado]}-g.png" width="132" height="132" alt="" style="display:block;margin:0 auto 18px;border:0">
    <img src="${img}/t-${p.estado}.png" width="400" alt="${titulo}" style="display:block;margin:0 auto 16px;border:0;width:100%;max-width:400px;height:auto;color:#F3EFE8;${F};font-size:30px;font-weight:bold">
    <span style="display:inline-block;background:#E0452E;border-radius:99px;padding:8px 18px;${F};font-size:15px;font-weight:bold;color:#0A0A0A">Pedido nº ${p.id}</span>
  </td></tr>
  ${pasos}
  <tr><td style="padding:22px 28px 0;${F};font-size:17px;line-height:26px;color:#2B2825">Hola <b>${escapar(p.nombre)}</b>, ${intro}</td></tr>
  ${datos}
  <tr><td style="padding:22px 24px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:18px;overflow:hidden">
    <tr><td style="padding:8px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filas}${p.descuento ? `<tr><td colspan="2" style="padding:12px 0;${F};font-size:15px;color:#2B2825">Descuento por recoger</td><td align="right" style="${F};font-size:15px;color:#2B2825;white-space:nowrap">−${euros(p.descuento)}</td></tr>` : ''}</table></td></tr>
    <tr><td style="background:#0A0A0A;padding:16px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="${F};font-size:17px;color:#F3EFE8">Total</td><td align="right" style="${F};font-size:26px;font-weight:bold;color:#F3EFE8;white-space:nowrap">${euros(p.total)}</td></tr></table></td></tr>
  </table></td></tr>
  ${activo ? `<tr><td style="padding:24px 24px 0"><a href="${enlace}" style="display:block;background:#E0452E;border-radius:16px;padding:19px;text-align:center;text-decoration:none;${F};font-size:18px;font-weight:bold;color:#0A0A0A">Seguir mi pedido</a></td></tr>` : ''}
  <tr><td style="padding:28px 24px 30px"><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
    <td width="48"><img src="${img}/telefono.png" width="48" height="48" alt="" style="display:block;border:0"></td>
    <td style="padding-left:14px;${F};font-size:14px;line-height:21px;color:#6B655C">¿Alguna duda? Llámanos<br><a href="tel:+34931942261" style="color:#0A0A0A;font-size:18px;font-weight:bold;text-decoration:none">931 94 22 61</a></td></tr></table>
    <div style="padding-top:20px;text-align:center;${F};font-size:12px;line-height:18px;color:#6B655C">Hanaki Sushi Barcelona<br>${DIRECCION}</div></td></tr>
</table></td></tr></table></body></html>`;
  const texto = `${titulo}. Pedido nº ${p.id}, total ${euros(p.total)}.${lista && p.estado === 'aceptado' ? ' Hora aproximada: ' + lista + '.' : ''} Sigue tu pedido: ${enlace} · Hanaki Sushi Barcelona, 931 94 22 61`;
  return { asunto: `${titulo} · Pedido nº ${p.id}`, html, texto };
}
