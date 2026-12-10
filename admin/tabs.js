// Menú del panel (Reservas · Pedidos · Fidelización · Carta · Estadísticas · Promos): barra inferior en el móvil y barra lateral en el ordenador.
// Uso: <nav class="tabs" data-on="reservas"></nav><script>HK_MENU()</script>   (los estilos están en /admin/panel.css)
(function(){
  var I = function(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  // [id, enlace, nombre, nombre en chino, icono]
  var TABS = [
    ['reservas', '/reservas/admin.html', 'Reservas', '预订', I('<rect x="3.5" y="5" width="17" height="15.5" rx="3.2"/><path d="M3.5 10.2h17M8 3v3.6M16 3v3.6"/><path d="M8.6 15.2l2.3 2.3 4.5-4.6"/>')],
    ['pedidos', '/admin/pedidos.html', 'Pedidos', '订单', I('<path d="M5.2 8.4h13.6l-.9 10.4a2 2 0 0 1-2 1.8H8.1a2 2 0 0 1-2-1.8z"/><path d="M9 8.4V7a3 3 0 0 1 6 0v1.4"/><path d="M9.3 12.4a2.7 2.7 0 0 0 5.4 0"/>')],
    ['fidelizacion', '/fidelidad/admin.html', 'Fidelización', '会员卡', I('<rect x="2.5" y="5" width="19" height="14" rx="3.2"/><path d="M12 8.6l1.1 2.2 2.4.4-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.4z"/>')],
    ['carta', '/admin/carta.html', 'Carta', '菜单', I('<path d="M12 6.6C10.2 5.2 7.6 4.6 4 4.6v13.2c3.6 0 6.2.6 8 2 1.8-1.4 4.4-2 8-2V4.6c-3.6 0-6.2.6-8 2z"/><path d="M12 6.6v13.2"/>')],
    ['estadisticas', '/admin/estadisticas.html', 'Estadísticas', '统计', I('<path d="M4 20.2h16"/><path d="M7 16.4v-4.6M12 16.4V5.2M17 16.4V9.4" stroke-width="2.6"/>')],
    ['promociones', '/admin/promociones.html', 'Promos', '促销', I('<path d="M3.2 10.8l17.6-5v12.4l-17.6-4.6z"/><path d="M11.4 16.9a3 3 0 0 1-5.8-1.5"/>')]
  ];
  var CLAVE = 'hk_pendientes';

  function globo(n){
    try { sessionStorage.setItem(CLAVE, n || 0); } catch(e){}
    document.querySelectorAll('nav.tabs a[data-t="reservas"]').forEach(function(a){
      var g = a.querySelector('.globo');
      if (!n) { if (g) g.remove(); return; }
      if (!g) { g = document.createElement('span'); g.className = 'globo'; a.querySelector('.ic').appendChild(g); }
      g.textContent = n > 99 ? '99+' : n;
      g.setAttribute('aria-label', n + ' ' + (window.HK_LANG === 'zh' ? '待确认' : 'por confirmar'));
    });
  }

  function pintar(){
    var zh = window.HK_LANG === 'zh';
    document.querySelectorAll('nav.tabs[data-on]').forEach(function(nav){
      if (nav.dataset.listo) return;
      nav.dataset.listo = '1';
      nav.setAttribute('aria-label', zh ? '菜单' : 'Menú del panel');
      nav.innerHTML = '<a class="tb-marca" href="/admin/"><img src="/assets/logo.png" alt="花木"><b>HANAKI</b></a>' + TABS.map(function(t){
        var on = t[0] === nav.dataset.on;
        return '<a class="tb' + (on ? ' on' : '') + '" data-t="' + t[0] + '" href="' + t[1] + '"' + (on ? ' aria-current="page"' : '') + '>' +
          '<span class="ic">' + (on ? '<i class="pill"></i>' : '') + t[4] + '</span><span class="tx">' + (zh ? t[3] : t[2]) + '</span></a>';
      }).join('');
    });
    var n = 0; try { n = +sessionStorage.getItem(CLAVE) || 0; } catch(e){}
    if (n) globo(n);
  }

  // Reservas pendientes de confirmar (de hoy en adelante): se ve desde cualquier pestaña
  function pedir(){
    if (document.hidden) return;
    fetch('/api/reservas/admin/lista', { cache: 'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){ if (j && j.pendientes) globo(j.pendientes.reduce(function(s, p){ return s + p.n; }, 0)); })
      .catch(function(){});
  }

  window.HK_MENU = pintar;
  window.HK_PENDIENTES = globo;   // la página de reservas lo llama con sus propios datos
  function listo(){
    pintar();
    var nav = document.querySelector('nav.tabs[data-on]');
    if (nav && nav.dataset.on !== 'reservas') { pedir(); setInterval(pedir, 60000); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
