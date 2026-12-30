// POST /api/fidelidad/admin/login  {password}   ·   GET = comprobar sesión   ·   DELETE = cerrar sesión
import { json, db, handle, body, HttpError, passwordCorrecta, cookieSesion, cookieCerrar, sesionValida } from '../_lib.js';
import { reservarIntento, borrarIntento } from '../../_seguridad.js';

// GET = ¿hay sesión abierta? (la usa la pantalla de bienvenida /admin/)
export const onRequestGet = handle(async ({ request, env }) => json({ ok: await sesionValida(request, env) }));

export const onRequestPost = handle(async ({ request, env }) => {
  const { password } = await body(request);
  // Máximo 8 contraseñas fallidas cada 15 minutos por IP (y 60 al día): adivinarla a lo bruto es imposible
  const DB = db(env);
  const intento = await reservarIntento(env, DB, request, 'login', [
    [8, 900, 'Demasiados intentos fallidos. Espera 15 minutos y vuelve a probar.'],
    [60, 86400, 'Demasiados intentos fallidos hoy desde esta conexión. Prueba con los datos del móvil o mañana.'],
  ]);
  if (!(await passwordCorrecta(env, password))) {
    await new Promise((r) => setTimeout(r, 800)); // frena intentos a lo bruto
    throw new HttpError(401, 'Contraseña incorrecta.');
  }
  await borrarIntento(DB, intento); // solo cuentan los fallidos
  return json({ ok: true }, 200, { 'set-cookie': await cookieSesion(env) });
});

export const onRequestDelete = () => json({ ok: true }, 200, { 'set-cookie': cookieCerrar });
