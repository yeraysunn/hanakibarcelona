// Enlaces a la recogida (data-pedir): solo se ven si los pedidos online están activados en el panel
fetch('/api/pedidos/info?e=1').then(function(r){ return r.json(); }).then(function(j){
  if (j.activo) document.querySelectorAll('[data-pedir]').forEach(function(a){ a.style.display = ''; });
}).catch(function(){});
