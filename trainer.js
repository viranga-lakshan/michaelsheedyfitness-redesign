/* Personal-trainer edition: small extras on top of app.js (gallery, videos, nav, lightbox live there). No libraries. */
(function () {
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  // scroll progress bar
  var bar = document.querySelector('.progress i');
  function prog() { var h = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
  addEventListener('scroll', prog, { passive: true }); prog();
  // reveal on scroll (the .rv class is only hidden when animations are allowed, see trainer.css)
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && document.documentElement.classList.contains('anim')) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rv.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });
  // number counters
  $$('.cnt').forEach(function (el) {
    var to = parseFloat(el.dataset.to), dec = +el.dataset.dec || 0;
    if (!isFinite(to) || !('IntersectionObserver' in window) || !document.documentElement.classList.contains('anim')) return;
    var done = false; new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || done) return; done = true; o.disconnect();
      var t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 1200), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec); if (k < 1) requestAnimationFrame(f); else el.textContent = to.toFixed(dec); })(t0);
    }, { threshold: .6 }).observe(el);
  });
  // hero photo drifts slowly (skipped when the person asked for less motion)
  var hp = document.querySelector('.t-hero-photo img');
  if (hp && document.documentElement.classList.contains('anim')) addEventListener('scroll', function () { if (scrollY < innerHeight) hp.style.transform = 'translateY(' + (scrollY * .12) + 'px) scale(1.06)'; }, { passive: true });
})();
