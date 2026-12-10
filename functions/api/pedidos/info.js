// GET /api/pedidos/info — carta, precios y horario de hoy
import { json, db, handle, ajustes, horario, HORA_LIMITE_ALCOHOL, cartaPublica, CATEGORIAS } from './_pedidos.js';

export const onRequestGet = handle(async ({ request, env }) => {
  const aj = await ajustes(db(env));
  if (new URL(request.url).searchParams.get('e')) return json({ activo: aj.activo, abierta: horario(aj).abierta }, 200, { 'cache-control': 'public, max-age=60' }); // para los enlaces de la web
  return json({ ...horario(aj), alcoholHasta: HORA_LIMITE_ALCOHOL, categorias: CATEGORIAS, carta: cartaPublica(aj) });
});
