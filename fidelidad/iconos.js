// Compañeros DIBUJADOS EN CÓDIGO (SVG) de la tarjeta de puntos.
// Cada uno es una función (cara) → SVG. Caras: 'normal' (lejos del premio), 'contento' (75 % o más) y 'super' (premio listo).
// Además de la cara, cambian de forma: p. ej. el onigiri sale solo, luego con alga y luego con corona.
// Para añadir uno: una entrada más en HK_ICONOS con su id (minúsculas, números y guiones), nombre y dibujo.
(function () {
  var TINTA = '#3B2A22';

  // Ojos, boca y coloretes según la cara. (cx, cy) = centro de la cara.
  function cara(c, cx, cy) {
    var ox = 11, s = '';
    if (c === 'super') {
      [-ox, ox].forEach(function (d) {
        var x = cx + d, y = cy;
        s += '<path d="M' + x + ' ' + (y - 6) + ' L' + (x + 1.8) + ' ' + (y - 1.8) + ' L' + (x + 6) + ' ' + y + ' L' + (x + 1.8) + ' ' + (y + 1.8) + ' L' + x + ' ' + (y + 6) + ' L' + (x - 1.8) + ' ' + (y + 1.8) + ' L' + (x - 6) + ' ' + y + ' L' + (x - 1.8) + ' ' + (y - 1.8) + 'Z" fill="#F2B632" stroke="' + TINTA + '" stroke-width="1.4" stroke-linejoin="round"/>';
      });
      s += '<path d="M' + (cx - 8) + ' ' + (cy + 7) + ' Q' + cx + ' ' + (cy + 20) + ' ' + (cx + 8) + ' ' + (cy + 7) + 'Z" fill="#B23A2A" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>';
      s += '<path d="M' + (cx - 4) + ' ' + (cy + 13) + ' Q' + cx + ' ' + (cy + 10) + ' ' + (cx + 4) + ' ' + (cy + 13) + '" fill="#F08A7A"/>';
    } else if (c === 'contento') {
      [-ox, ox].forEach(function (d) {
        s += '<path d="M' + (cx + d - 4.5) + ' ' + (cy + 1.5) + ' Q' + (cx + d) + ' ' + (cy - 5) + ' ' + (cx + d + 4.5) + ' ' + (cy + 1.5) + '" fill="none" stroke="' + TINTA + '" stroke-width="2.6" stroke-linecap="round"/>';
      });
      s += '<path d="M' + (cx - 6) + ' ' + (cy + 7) + ' Q' + cx + ' ' + (cy + 16) + ' ' + (cx + 6) + ' ' + (cy + 7) + 'Z" fill="#B23A2A" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>';
    } else {
      [-ox, ox].forEach(function (d) {
        s += '<ellipse cx="' + (cx + d) + '" cy="' + cy + '" rx="3.6" ry="4.6" fill="' + TINTA + '"/><circle cx="' + (cx + d + 1.2) + '" cy="' + (cy - 1.6) + '" r="1.3" fill="#fff"/>';
      });
      s += '<path d="M' + (cx - 4.5) + ' ' + (cy + 8) + ' Q' + cx + ' ' + (cy + 12.5) + ' ' + (cx + 4.5) + ' ' + (cy + 8) + '" fill="none" stroke="' + TINTA + '" stroke-width="2.2" stroke-linecap="round"/>';
    }
    s += '<ellipse cx="' + (cx - ox - 5) + '" cy="' + (cy + 7) + '" rx="4" ry="2.4" fill="#F4A3A0" opacity=".85"/><ellipse cx="' + (cx + ox + 5) + '" cy="' + (cy + 7) + '" rx="4" ry="2.4" fill="#F4A3A0" opacity=".85"/>';
    return s;
  }

  function corona(cx, y) {
    return '<path d="M' + (cx - 13) + ' ' + (y + 13) + ' L' + (cx - 15) + ' ' + y + ' L' + (cx - 6) + ' ' + (y + 6) + ' L' + cx + ' ' + (y - 3) + ' L' + (cx + 6) + ' ' + (y + 6) + ' L' + (cx + 15) + ' ' + y + ' L' + (cx + 13) + ' ' + (y + 13) + 'Z" fill="#E0452E" stroke="' + TINTA + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="' + cx + '" cy="' + (y + 8.5) + '" r="2.2" fill="#F2B632"/>';
  }

  function svg(cuerpo) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + cuerpo + '</svg>';
  }

  window.HK_ICONOS = [
    {
      id: 'onigiri', nombre: 'Onigiri',
      // normal: solo · contento: con alga · súper: con alga, sésamo y corona
      dibujo: function (c) {
        var arroz = '<path d="M50 16 C57 16 62 21 67 29 L85 61 C92 74 85 88 70 88 L30 88 C15 88 8 74 15 61 L33 29 C38 21 43 16 50 16Z" fill="#FFFDF7" stroke="' + TINTA + '" stroke-width="3" stroke-linejoin="round"/>';
        var granos = '<path d="M40 40 q2 -1.5 4 0 M58 44 q2 -1.5 4 0 M30 64 q2 -1.5 4 0 M68 66 q2 -1.5 4 0" fill="none" stroke="#E5DDCD" stroke-width="1.6" stroke-linecap="round"/>';
        var alga = c === 'normal' ? '' : '<path d="M36 70 L64 70 L64 88 L36 88Z" fill="#22302A" stroke="' + TINTA + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M41 75 L59 75" stroke="#3E5247" stroke-width="1.6" stroke-linecap="round"/>';
        var sesamo = c === 'super' ? '<g fill="#E8D7A8" stroke="' + TINTA + '" stroke-width=".8"><ellipse cx="42" cy="33" rx="1.8" ry="1.1" transform="rotate(-30 42 33)"/><ellipse cx="58" cy="31" rx="1.8" ry="1.1" transform="rotate(25 58 31)"/><ellipse cx="25" cy="70" rx="1.8" ry="1.1"/><ellipse cx="76" cy="72" rx="1.8" ry="1.1"/></g>' : '';
        return svg(arroz + granos + alga + sesamo + cara(c, 50, c === 'normal' ? 54 : 50) + (c === 'super' ? corona(50, 3) : ''));
      },
    },
    {
      id: 'maki', nombre: 'Maki',
      // normal: maki de salmón · contento: con aguacate · súper: con aguacate, huevas y corona
      dibujo: function (c) {
        var alga = '<circle cx="50" cy="56" r="38" fill="#22302A" stroke="' + TINTA + '" stroke-width="3"/>';
        var arroz = '<circle cx="50" cy="56" r="31" fill="#FFFDF7"/>';
        var salmon = '<circle cx="' + (c === 'normal' ? 50 : 45) + '" cy="40" r="9" fill="#F0804F" stroke="' + TINTA + '" stroke-width="2"/><path d="M' + (c === 'normal' ? 45 : 40) + ' 38 q5 3 10 0" fill="none" stroke="#FFD2B8" stroke-width="1.6" stroke-linecap="round"/>';
        var aguacate = c === 'normal' ? '' : '<path d="M56 33 q10 -2 11 8 q-6 6 -11 -1Z" fill="#9CC46B" stroke="' + TINTA + '" stroke-width="2" stroke-linejoin="round"/>';
        var huevas = c === 'super' ? '<g fill="#F26B3A" stroke="' + TINTA + '" stroke-width=".8"><circle cx="24" cy="44" r="2.6"/><circle cx="21" cy="52" r="2.6"/><circle cx="78" cy="46" r="2.6"/><circle cx="80" cy="54" r="2.6"/></g>' : '';
        return svg(alga + arroz + salmon + aguacate + huevas + cara(c, 50, 61) + (c === 'super' ? corona(50, 4) : ''));
      },
    },
  ];
})();
