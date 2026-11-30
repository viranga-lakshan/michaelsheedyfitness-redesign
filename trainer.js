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
  // videos: previous / next arrows, a counter, dots and a swipe, all driving the same tabs that app.js already plays
  var tabs = $$('.rt');
  if (tabs.length > 1) {
    var dots = $$('.t-dot'), cur = document.getElementById('tCur'), frame = document.querySelector('.pour-frame'), strip = document.querySelector('.reel-tabs');
    var at = function () { for (var i = 0; i < tabs.length; i++) if (tabs[i].classList.contains('on')) return i; return 0; };
    var go = function (i) { tabs[(i + tabs.length) % tabs.length].click(); };
    var sync = function () {
      var i = at(); if (cur) cur.textContent = i + 1;
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      if (strip && tabs[i]) strip.scrollTo({ left: tabs[i].offsetLeft - strip.clientWidth / 2 + tabs[i].offsetWidth / 2, behavior: 'smooth' });
    };
    tabs.forEach(function (t) { new MutationObserver(sync).observe(t, { attributes: true, attributeFilter: ['class'] }); });
    var stop = function (e) { e.stopPropagation(); };
    [['.t-prev', -1], ['.t-next', 1]].forEach(function (p) { var b = document.querySelector(p[0]); if (b) b.addEventListener('click', function (e) { stop(e); go(at() + p[1]); }); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    var x0 = null, y0 = 0, swiped = false;
    if (frame) {
      frame.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; swiped = false; }, { passive: true });
      frame.addEventListener('touchend', function (e) {
        if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; go(at() + (dx < 0 ? 1 : -1)); }
      }, { passive: true });
      frame.addEventListener('click', function (e) { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
      frame.tabIndex = 0; frame.setAttribute('aria-roledescription', 'carousel');
      frame.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(at() + 1); else if (e.key === 'ArrowLeft') go(at() - 1); });
    }
    sync();
  }
  // hero photo drifts slowly (skipped when the person asked for less motion)
  var hp = document.querySelector('.t-hero-photo img');
  if (hp && document.documentElement.classList.contains('anim')) addEventListener('scroll', function () { if (scrollY < innerHeight) hp.style.transform = 'translateY(' + (scrollY * .12) + 'px) scale(1.06)'; }, { passive: true });
})();
