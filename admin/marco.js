// HANAKI · panel dentro de la app guardada en la pantalla de inicio (iPhone).
// Al guardar el panel en el inicio, iOS solo considera «de la app» la carpeta desde la que se guardó. Si la dirección de arriba
// sale de ahí (por ejemplo de /fidelidad/ a /reservas/), pone su barra de navegador (atrás, compartir, recargar, Safari).
// Para que no salga en ninguna pestaña, en ese modo la dirección de arriba no cambia nunca: las demás pantallas del panel
// se abren dentro de un marco a pantalla completa. En el navegador normal (Safari, Chrome, ordenador) todo va como siempre.
// Lo cargan las 6 páginas del panel. Para probarlo en un navegador normal: añadir ?marco=1 a la dirección (y ?marco=0 para quitarlo).
(function(){
  var prueba = null;
  try {
    var q = new URLSearchParams(location.search).get('marco');
    if (q === '1') sessionStorage.setItem('hk_marco', '1'); else if (q === '0') sessionStorage.removeItem('hk_marco');
    prueba = sessionStorage.getItem('hk_marco');
  } catch(e){}
  var dentro = false; try { dentro = window.top !== window.self; } catch(e){ dentro = true; }
  var enApp = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || prueba === '1';
  var usar = enApp && !dentro;   // solo la página de arriba hace de carcasa; dentro del marco se navega normal

  function abrir(url){
    var caja = document.getElementById('hk-marco'), m;
    if (!caja) {
      // la página de arriba se queda quieta: fuera sus temporizadores y su contenido
      var t = setTimeout(function(){}, 0); while (t >= 0) { clearTimeout(t); clearInterval(t); t--; }
      Array.prototype.forEach.call(document.body.children, function(el){ el.hidden = true; });
      caja = document.createElement('div'); caja.id = 'hk-marco';
      // el marco ocupa solo la zona segura: así la hora de arriba y la raya de abajo del iPhone no pisan nada
      caja.style.cssText = 'position:fixed;inset:0;z-index:100;overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);background:linear-gradient(#0A0A0A 0 50%,#100F0E 50% 100%)';
      m = document.createElement('iframe');
      m.title = 'Panel Hanaki'; m.setAttribute('allow', 'camera; clipboard-write; web-share');
      m.style.cssText = 'display:block;width:100%;max-width:100%;height:100%;border:0;background:#0A0A0A';
      // Si el iPhone ya le da a la página de dentro los márgenes de la zona segura, el marco ocupa toda la pantalla y no se ponen dos veces
      m.addEventListener('load', function(){
        try {
          var d = m.contentDocument, s = d.createElement('div');
          s.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
          d.documentElement.appendChild(s);
          var cs = d.defaultView.getComputedStyle(s), ya = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) > 0;
          s.remove();
          if (ya) caja.style.padding = '0';
        } catch(e){}
      });
      caja.appendChild(m); document.body.appendChild(caja);
      // la página de arriba queda clavada: no se puede arrastrar ni rebota hacia ningún lado
      var h = document.documentElement.style, c = document.body.style;
      h.overflow = 'hidden'; h.overscrollBehavior = 'none'; h.height = '100%';
      c.position = 'fixed'; c.top = c.left = c.right = c.bottom = '0'; c.width = '100%'; c.height = '100%'; c.minHeight = '0';
      c.margin = '0'; c.padding = '0'; c.overflow = 'hidden'; c.overscrollBehavior = 'none';
    } else m = caja.firstChild;
    m.src = url;
  }

  // Ir a otra pantalla del panel (la usan las páginas en vez de location.replace)
  window.HK_IR = function(url){ if (usar) abrir(url); else location.replace(url); };

  if (!usar) return;
  // Menú, logo y cualquier enlace interno: se abren en el marco en vez de cambiar la dirección de arriba
  document.addEventListener('click', function(e){
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch(ex){ return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.hash) return;
    e.preventDefault(); abrir(u.href);
  }, true);
})();
