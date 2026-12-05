// GET /api/estadisticas/admin/ultimas?dias=7|30|90 — las últimas visitas a la web, una fila por visitante y día:
// cuándo entró (día y hora), de dónde venía, con qué aparato, qué páginas vio y qué botones pulsó.
// No hay datos personales: el «visitante» es un código que cambia cada día (ver _estadisticas.js).
import { json, db, handle } from '../../fidelidad/_lib.js';
import { tablaVisitas } from '../../_estadisticas.js';
import { hoyMadrid } from '../../reservas/_comun.js';

const restar = (f, n) => new Date(Date.parse(f) - n * 864e5).toISOString().slice(0, 10);

export const onRequestGet = handle(async ({ request, env }) => {
  const DB = db(env);
  await tablaVisitas(DB);
  const q = new URL(request.url).searchParams;
  const dias = [7, 30, 90].includes(Number(q.get('dias'))) ? Number(q.get('dias')) : 30;
  const hasta = hoyMadrid(), desde = restar(hasta, dias - 1);
  const { results } = await DB.prepare(`SELECT id, dia, hora, minuto, tipo, ruta, origen, dispositivo, pais, visitante FROM visitas
      WHERE dia BETWEEN ? AND ? ORDER BY id DESC LIMIT 3000`).bind(desde, hasta).all();
  const grupos = new Map();
  for (const r of results.reverse()) { // de la más antigua a la más reciente
    const k = r.dia + '|' + r.visitante;
    let g = grupos.get(k);
    if (!g) { g = { dia: r.dia, hora: r.hora, minuto: r.minuto, ultHora: r.hora, ultMin: r.minuto, origen: null, dispositivo: r.dispositivo, pais: r.pais, paginas: [], acciones: [], ultimo: r.id }; grupos.set(k, g); }
    g.ultimo = r.id; g.ultHora = r.hora; g.ultMin = r.minuto;
    if (r.tipo === 'vista') {
      if (!g.origen && r.origen !== 'interno') g.origen = r.origen;
      if (g.paginas[g.paginas.length - 1] !== r.ruta) g.paginas.push(r.ruta);
    } else if (!g.acciones.includes(r.tipo)) g.acciones.push(r.tipo);
  }
  const visitas = [...grupos.values()].sort((a, b) => (b.dia + String(b.ultHora).padStart(2, '0') + String(b.ultMin ?? 99).padStart(2, '0')).localeCompare(a.dia + String(a.ultHora).padStart(2, '0') + String(a.ultMin ?? 99).padStart(2, '0')) || b.ultimo - a.ultimo).slice(0, 100)
    .map(({ ultimo, ...g }) => ({ ...g, origen: g.origen || 'interno', paginas: g.paginas.slice(0, 12) }));
  return json({ dias, desde, hasta, total: grupos.size, visitas });
});
