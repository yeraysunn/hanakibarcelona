// GET /api/reservas/horas?fecha=YYYY-MM-DD — horas que el restaurante ha cerrado ese día (público)
import { json, db, handle, tabla, validarFecha, horasCerradas } from './_comun.js';
import { tg } from './_telegram.js';
import { asegurarMensajes } from '../telegram/_respuestas.js';
import { deshacerEnAntiguos } from '../telegram/_deshacer.js';

export const onRequestGet = handle(async (ctx) => {
  const { request, env } = ctx;
  // de paso, que el bot reciba las respuestas del grupo (una vez por instancia; ver telegram/_respuestas.js)
  ctx.waitUntil(asegurarMensajes(env, tg));
  ctx.waitUntil(deshacerEnAntiguos(env, tg)); // una vez: botón ↩️ Deshacer en los avisos ya gestionados
  const DB = db(env);
  await tabla(DB);
  const fecha = new URL(request.url).searchParams.get('fecha') || '';
  validarFecha(fecha);
  return json({ fecha, cerradas: await horasCerradas(DB, fecha) });
});
