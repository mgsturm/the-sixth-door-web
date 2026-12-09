/* La Sexta Puerta. El Cubo — comportamiento del sitio
   1) Animación de entrada (la puerta se abre)
   2) Aparición suave de las secciones al bajar
   3) Fondo que se oscurece un poco al salir de la portada */
(function () {
  'use strict';
  var root = document.documentElement;
  var body = document.body;
  var intro = document.getElementById('intro');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var forzar = /[?&]intro\b/.test(window.location.search);   // agregar ?intro al link fuerza la animación
  // La animación se repite en cada visita y en cada recarga; solo se omite si la persona vuelve desde otra página del sitio
  var interno = !!document.referrer && document.referrer.indexOf(window.location.origin) === 0;
  var visto = interno;

  var terminado = false;
  function revelar() { body.classList.add('listo'); }

  function terminar() {
    if (terminado) return;
    terminado = true;
    if (intro) intro.hidden = true;
    revelar();
    window.scrollTo(0, 0);
  }

  /* ---------- 1) Intro ---------- */
  if (!intro) {
    revelar();
  } else if (reduce || (visto && !forzar)) {
    terminar();
  } else {
    var imgs = [].slice.call(intro.querySelectorAll('img'));
    var listas = Promise.all(imgs.map(function (img) {
      return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    }));
    var limite = new Promise(function (ok) { setTimeout(ok, 2500); });

    Promise.race([listas, limite]).then(function () {
      if (terminado) return;
      intro.classList.add('play');
      setTimeout(revelar, 2550);                  // el texto del hero entra mientras la puerta se desvanece
      intro.addEventListener('animationend', function (e) {
        if (e.target === intro && e.animationName === 'intro-salida') terminar();
      });
      setTimeout(terminar, 4800);                 // seguridad
    });

    intro.addEventListener('click', function () {   // tocar la pantalla = saltar la animación
      if (terminado) return;
      intro.classList.remove('play');
      intro.classList.add('saltar');
      revelar();
      setTimeout(terminar, 380);
    });
  }

  /* Enlaces todavía sin destino (por ejemplo THE SIXTH DOOR): no hacen nada */
  [].slice.call(document.querySelectorAll('a[data-pendiente]')).forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---------- 2) Aparición al bajar ---------- */
  var items = [].slice.call(document.querySelectorAll('.rv'));
  var fuera = items.filter(function (el) { return !el.closest('.hero'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    fuera.forEach(function (el) { io.observe(el); });
  } else {
    fuera.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 3) Fondo que se atenúa al bajar ---------- */
  var nav = document.querySelector('.nav');
  var fijo = body.getAttribute('data-dim');         // en páginas simples el fondo ya viene atenuado
  if (fijo !== null) {
    root.style.setProperty('--dim', fijo);
  } else {
    var pendiente = false;
    var actualizar = function () {
      pendiente = false;
      var h = window.innerHeight || 700;
      var y = window.pageYOffset || 0;
      var v = Math.min(1, Math.max(0, (y - h * 0.15) / (h * 0.6)));
      root.style.setProperty('--dim', (v * 0.62).toFixed(3));
      if (nav) nav.classList.toggle('fondo', y > 60);
    };
    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; window.requestAnimationFrame(actualizar); }
    }, { passive: true });
    actualizar();
  }
})();
