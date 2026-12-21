// Extras de la tarjeta: compañeros que se desbloquean, niveles del compañero y logros.
// No exporta onRequest, así que no crea ninguna ruta pública.

// Visitas necesarias para desbloquear cada compañero (los que no salen aquí están libres desde el principio).
// Una visita = una cuenta con puntos (o un sello del sistema antiguo).
export const DESBLOQUEO = { gato: 1, panda: 2, koi: 3, edamame: 4, sakura: 5, gyoza: 6, pulpo: 7, pollito: 8, conejito: 9, shiba: 10, gamba: 12, zorrito: 15 };
// «Coleccionista» se gana con 10 compañeros (visita 10), no con todos: así añadir compañeros nuevos no le quita el logro a nadie.
const COLECCION = 10;

// Compañeros exclusivos: id → emails de los socios que pueden verlo y elegirlo (nadie más lo ve en su tarjeta)
export const EXCLUSIVOS = { yeray: ['yeraysunn@gmail.com'] };
export function exclusivosDe(socio) {
  const e = String(socio?.email || '').trim().toLowerCase();
  return Object.keys(EXCLUSIVOS).filter((id) => e && EXCLUSIVOS[id].includes(e));
}

// Niveles por puntos ganados en total (canjear no hace bajar de nivel). Cada nivel añade un accesorio al compañero.
export const NIVELES = [
  { n: 1, nombre: 'Recién llegado', desde: 0, accesorio: null },
  { n: 2, nombre: 'Habitual', desde: 10000, accesorio: 'cojín' },
  { n: 3, nombre: 'De la casa', desde: 25000, accesorio: 'medalla' },
  { n: 4, nombre: 'Fiel', desde: 50000, accesorio: 'capa' },
  { n: 5, nombre: 'Leyenda', desde: 100000, accesorio: 'aura de oro' },
];
export function nivelDe(puntosTotales) {
  let nv = NIVELES[0];
  for (const x of NIVELES) if ((puntosTotales || 0) >= x.desde) nv = x;
  const sig = NIVELES.find((x) => x.desde > (puntosTotales || 0)) || null;
  return { ...nv, siguiente: sig && { n: sig.n, nombre: sig.nombre, desde: sig.desde, accesorio: sig.accesorio, faltan: sig.desde - (puntosTotales || 0) } };
}

// Logros: id, icono, nombre, cómo se consigue y la condición
export const LOGROS = [
  { id: 'primera', icono: '🍣', nombre: 'Primera visita', como: 'Suma puntos por primera vez', ok: (s) => s.visitas >= 1 },
  { id: 'habitual', icono: '🥢', nombre: 'Habitual', como: '5 visitas', ok: (s) => s.visitas >= 5 },
  { id: 'casa', icono: '🏮', nombre: 'De la casa', como: '10 visitas', ok: (s) => s.visitas >= 10 },
  { id: 'leyenda', icono: '👑', nombre: 'Leyenda', como: '25 visitas', ok: (s) => s.visitas >= 25 },
  { id: 'mes', icono: '📅', nombre: 'Tres en un mes', como: '3 visitas en el mismo mes', ok: (s) => s.mesMax >= 3 },
  { id: 'premio', icono: '🎁', nombre: 'Primer premio', como: 'Canjea tu primer premio', ok: (s) => s.canjes >= 1 },
  { id: 'online', icono: '📲', nombre: 'Reserva online', como: 'Ven con una reserva hecha en la web', ok: (s) => s.reservas >= 1 },
  { id: 'noche', icono: '🌙', nombre: 'Noche Hanaki', como: 'Ven a cenar con reserva', ok: (s) => s.noches >= 1 },
  { id: 'mesa', icono: '🎉', nombre: 'Gran mesa', como: 'Ven con una reserva de 8 o más', ok: (s) => s.grupoMax >= 8 },
  { id: 'puntos', icono: '⭐', nombre: '50.000 puntos', como: 'Gana 50.000 puntos en total', ok: (s) => s.puntosTotales >= 50000 },
  { id: 'coleccion', icono: '🐾', nombre: 'Coleccionista', como: 'Desbloquea 10 compañeros', ok: (s) => Object.values(DESBLOQUEO).filter((v) => s.visitas >= v).length >= COLECCION },
];

// Datos del socio que hacen falta para todo lo anterior
export async function estadisticasSocio(DB, socio) {
  const seguro = async (p, def) => { try { return await p; } catch { return def; } };
  const v = await DB.prepare(`SELECT COUNT(*) n FROM movimientos WHERE socio_id = ? AND tipo IN ('compra', 'sello')`).bind(socio.id).first();
  const m = await DB.prepare(`SELECT COUNT(*) n FROM movimientos WHERE socio_id = ? AND tipo IN ('compra', 'sello') GROUP BY strftime('%Y-%m', creado) ORDER BY n DESC LIMIT 1`).bind(socio.id).first();
  const r = await seguro(DB.prepare(`SELECT COUNT(*) n, COALESCE(MAX(adultos + ninos + bebes), 0) grupo, COALESCE(SUM(hora >= '19:00'), 0) noches
    FROM reservas WHERE estado = 'llego' AND (telefono = ? OR (? IS NOT NULL AND email = ?))`).bind(socio.telefono, socio.email, socio.email).first(), null);
  return {
    visitas: v?.n || 0, mesMax: m?.n || 0, canjes: socio.premios || 0, puntosTotales: socio.puntos_totales || 0,
    reservas: r?.n || 0, grupoMax: r?.grupo || 0, noches: r?.noches || 0,
  };
}

export function logrosDe(s) {
  return LOGROS.map((l) => ({ id: l.id, icono: l.icono, nombre: l.nombre, como: l.como, ok: !!l.ok(s) }));
}

// ¿Puede elegir este compañero? (el que ya tiene elegido siempre vale, aunque ahora estuviera bloqueado)
export function compDisponible(id, visitas, actual) {
  return id === actual || !(id in DESBLOQUEO) || visitas >= DESBLOQUEO[id];
}

// Todo lo que ve el cliente en su tarjeta
export function extrasPublicos(socio, s) {
  return { visitas: s.visitas, desbloqueo: DESBLOQUEO, exclusivos: exclusivosDe(socio), nivel: nivelDe(s.puntosTotales), logros: logrosDe(s) };
}
