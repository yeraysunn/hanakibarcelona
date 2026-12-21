// Compañeros CON IMAGEN (WebP) de la tarjeta de puntos.
// Para añadir uno: sube las imágenes a fidelidad/companeros/ y añade UNA línea aquí.
//   · Con 3 caras:  { id: 'panda', nombre: 'Panda', caras: 3 }  → panda-normal.webp, panda-contento.webp, panda-super.webp
//   · Con 1 imagen: { id: 'zorro', nombre: 'Zorro', caras: 1 }  → zorro.webp (la misma para las tres caras)
//   · Opcional: grande: true (se ve más grande) · sinAccesorios: true (sin cojín, medalla, capa ni aura de nivel)
// El id: minúsculas, números y guiones. Imágenes cuadradas con fondo transparente (unos 400×400 px).
window.HK_COMPANEROS = [
  { id: 'nigiri', nombre: 'Nigiri', caras: 3 },
  { id: 'onigiri', nombre: 'Onigiri', caras: 3 },
  { id: 'maki', nombre: 'Maki', caras: 3 },
  { id: 'gato', nombre: 'Gato de la suerte', caras: 3 },
  { id: 'panda', nombre: 'Panda', caras: 3 },
  { id: 'koi', nombre: 'Pez koi', caras: 3 },
  { id: 'edamame', nombre: 'Edamames', caras: 3 },
  { id: 'sakura', nombre: 'Flor de cerezo', caras: 3 },
  { id: 'gyoza', nombre: 'Gyoza dormilona', caras: 3 },
  { id: 'pulpo', nombre: 'Pulpito', caras: 3 },
  { id: 'pollito', nombre: 'Pollito', caras: 3 },
  { id: 'conejito', nombre: 'Conejito mochi', caras: 3 },
  { id: 'shiba', nombre: 'Shiba', caras: 3 },
  { id: 'gamba', nombre: 'Gambita tempura', caras: 3 },
  { id: 'zorrito', nombre: 'Zorrito', caras: 3 },
  // Exclusivos: solo los ve quien tenga su email en EXCLUSIVOS (functions/api/fidelidad/_extras.js)
  { id: 'yeray',  nombre: 'Pain', caras: 1, exclusivo: true, grande: true, sinAccesorios: true },
];

// ---- Todo junto: compañeros con imagen + dibujados en código (iconos.js) ----
window.HK_COMP = (function () {
  var V = '20261217';
  // Exclusivos que puede ver esta tarjeta (los manda el servidor en extras.exclusivos)
  function verExcl(c) { return !c.exclusivo || (window.HK_EXCL || []).indexOf(c.id) >= 0; }
  function lista() {
    return (window.HK_COMPANEROS || []).filter(verExcl).map(function (c) { return { id: c.id, nombre: c.nombre, img: c }; })
      .concat((window.HK_ICONOS || []).map(function (c) { return { id: c.id, nombre: c.nombre, svg: c }; }));
  }
  function buscar(id) {
    var l = lista();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return l[0];
  }
  // Accesorios que gana con el nivel (se van sumando): 2 cojín · 3 medalla · 4 capa · 5 aura de oro
  var ACC = {
    aura: '<i class="acc acc--aura"></i>',
    capa: '<i class="acc acc--capa"><svg viewBox="0 0 100 80" aria-hidden="true"><path d="M30 4 Q50 12 70 4 L94 74 Q50 84 6 74Z" fill="#B8321F" stroke="#3B2A22" stroke-width="3" stroke-linejoin="round"/><path d="M30 4 Q50 12 70 4 L74 16 Q50 24 26 16Z" fill="#E0452E"/></svg></i>',
    cojin: '<i class="acc acc--cojin"><svg viewBox="0 0 100 30" aria-hidden="true"><ellipse cx="50" cy="17" rx="47" ry="11" fill="#8E2A1B"/><ellipse cx="50" cy="13" rx="47" ry="11" fill="#E0452E" stroke="#3B2A22" stroke-width="2.5"/><path d="M14 9 Q50 3 86 9" fill="none" stroke="#F3A08F" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="16" r="3.5" fill="#F2B632" stroke="#3B2A22" stroke-width="1.5"/><circle cx="96" cy="16" r="3.5" fill="#F2B632" stroke="#3B2A22" stroke-width="1.5"/></svg></i>',
    medalla: '<i class="acc acc--medalla"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M10 0 L20 18 L30 0 L38 0 L26 24 L14 24 L2 0Z" fill="#E0452E" stroke="#3B2A22" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="34" r="15" fill="#F2B632" stroke="#3B2A22" stroke-width="2.5"/><circle cx="20" cy="34" r="10" fill="none" stroke="#C98B16" stroke-width="1.5"/><path d="M20 26 L22.4 31.5 L28 32 L23.7 35.6 L25 41 L20 38 L15 41 L16.3 35.6 L12 32 L17.6 31.5Z" fill="#fff8e0"/></svg></i>',
  };
  function accesorios(nivel) {
    var n = Number(nivel) || 1, detras = '', debajo = '', delante = '';
    if (n >= 5) detras += ACC.aura;
    if (n >= 4) detras += ACC.capa;
    if (n >= 2) debajo += ACC.cojin;
    if (n >= 3) delante += ACC.medalla;
    return { detras: detras + debajo, delante: delante };
  }

  // HTML del compañero con la cara pedida. La cara «super» lleva rayos y destellos alrededor.
  // op.nivel: pinta los accesorios del nivel · op.bloqueado: en sombra (aún no desbloqueado)
  function html(id, caraNombre, clase, op) {
    op = op || {};
    var c = buscar(id), cara = caraNombre === 'super' || caraNombre === 'contento' ? caraNombre : 'normal', dentro;
    if (c.svg) dentro = c.svg.dibujo(cara);
    else dentro = '<img src="companeros/' + c.id + (c.img.caras === 1 ? '' : '-' + cara) + '.webp?v=' + V + '" alt="" draggable="false" decoding="async">';
    var extra = cara === 'super' ? '<i class="comp__rayos"></i><i class="comp__d d1">✦</i><i class="comp__d d2">✦</i><i class="comp__d d3">✦</i>' : '';
    var conAcc = op.nivel && !(c.img && c.img.sinAccesorios);
    var acc = conAcc ? accesorios(op.nivel) : { detras: '', delante: '' };
    return '<span class="comp comp--' + cara + (conAcc ? ' comp--nv' + op.nivel : '') + (c.img && c.img.grande ? ' comp--grande' : '') + (op.bloqueado ? ' comp--bloq' : '') + (clase ? ' ' + clase : '') + '" data-comp="' + c.id + '">' + extra + acc.detras + '<span class="comp__fig">' + dentro + '</span>' + acc.delante + '</span>';
  }
  // Libres desde el principio: los que no tienen visitas en el mapa de desbloqueo (llega del servidor).
  // El primero libre de la lista es el compañero por defecto.
  function libre(id, desbloqueo, visitas) { return !desbloqueo || !(id in desbloqueo) || (visitas || 0) >= desbloqueo[id]; }
  return { lista: lista, buscar: buscar, html: html, libre: libre,
    porDefecto: function (desbloqueo) { var l = lista(); for (var i = 0; i < l.length; i++) if (libre(l[i].id, desbloqueo, 0)) return l[i].id; return l[0].id; } };
})();
