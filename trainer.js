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
  // pause / play button for the video (it plays by itself, so a keyboard user must be able to stop it): it presses the video the way a click does
  var tp = document.getElementById('tPause'), tv = document.getElementById('pourVid');
  if (tp && tv) {
    var tpLab = function () { var on = !tv.paused; tp.setAttribute('aria-pressed', String(!on)); tp.firstChild.textContent = on ? 'Pause video' : 'Play video'; };
    tp.addEventListener('click', function () { tv.click(); setTimeout(tpLab, 80); });
    ['playing', 'pause'].forEach(function (e) { tv.addEventListener(e, tpLab); });
    tpLab();
  }
  // before / after: the slider moves the line; keyboard arrows work because it is a real range input
  $$('.t-ba').forEach(function (f) { var r = f.querySelector('input'); if (r) { r.setAttribute('aria-valuetext', 'Showing ' + r.value + ' percent of the before photo'); r.addEventListener('input', function () { f.style.setProperty('--pos', r.value + '%'); r.setAttribute('aria-valuetext', 'Showing ' + r.value + ' percent of the before photo'); }); } });

  // application: six short steps in a dialog. A concept site only shows the flow (nothing is sent);
  // a real site sends it to the coach (free Google Apps Script inbox) or opens an e-mail to the coach.
  var dlg = document.getElementById('apply');
  if (dlg && dlg.showModal) {
    var A = (window.SITE || {}).apply || { mode: 'demo' }, form = dlg.querySelector('form'), steps = Array.prototype.slice.call(dlg.querySelectorAll('.ap-step'));
    var bar = dlg.querySelector('.ap-bar i'), cnt = dlg.querySelector('.ap-count b'), err = dlg.querySelector('.ap-err'), back = dlg.querySelector('.ap-back'), next = dlg.querySelector('.ap-next');
    var done = dlg.querySelector('.ap-done'), k = 0, opened = 0, sending = false, last = null;
    var show = function (i) {
      bar.style.transition = ''; dlg.querySelector('.ap-count').hidden = false; k = i; steps.forEach(function (s, j) { s.hidden = j !== i; }); done.hidden = true; err.textContent = '';
      bar.style.width = ((i + 1) / steps.length * 100) + '%'; cnt.textContent = i + 1; back.hidden = i === 0; next.hidden = false;
      next.textContent = i === steps.length - 1 ? 'Send application' : 'Next';
      var f = steps[i].querySelector('input:not([type=hidden]),textarea'); if (f) setTimeout(function () { f.focus(); }, 30);
    };
    var open = function (e) { if (e) e.preventDefault(); last = document.activeElement; if (!dlg.open) { show(done.hidden ? k : 0); dlg.showModal(); opened = Date.now(); } };
    var close = function () { dlg.close(); };
    dlg.addEventListener('close', function () { if (last && last.focus) last.focus(); });
    $$('[data-apply]').forEach(function (a) { a.addEventListener('click', open); });
    dlg.querySelector('.ap-x').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    var ok = function (i) {
      var s = steps[i], bad = '';
      s.querySelectorAll('input[required],textarea[required]').forEach(function (f) {
        if (bad) return;
        if (f.type === 'checkbox' ? !f.checked : !f.value.trim()) bad = f.type === 'checkbox' ? 'Please tick the box to agree.' : 'Please fill in your ' + (f.name === 'email' ? 'email' : f.name) + '.';
        else if (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(f.value.trim())) bad = 'Please check your email address.';
      });
      var g = s.querySelector('[data-req]'); if (!bad && g && !s.querySelector('input[name="' + g.dataset.req + '"]:checked')) bad = 'Please choose one.';
      err.textContent = bad; return !bad;
    };
    var finish = function (text, demo) {
      steps.forEach(function (s) { s.hidden = true; }); done.hidden = false; done.querySelector('.ap-done-t').textContent = text;
      done.querySelector('.ap-done-h').textContent = demo ? 'Here is how it works.' : 'Application received.';
      var d = data(), rows = [['Goal', d.goal], ['Experience', d.experience], ['Start', d.start], ['Budget', d.budget]].filter(function (r) { return r[1]; }), ul = done.querySelector('.ap-recap'); ul.innerHTML = '';
      rows.forEach(function (r) { var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = r[0]; b.textContent = r[1]; li.appendChild(a); li.appendChild(b); ul.appendChild(li); });
      done.querySelector('.ap-demo').hidden = !demo;
      bar.style.transition = 'none'; bar.style.width = '100%'; back.hidden = true; next.hidden = true; err.textContent = ''; dlg.querySelector('.ap-count').hidden = true; done.focus();
    };
    done.querySelector('.ap-close').addEventListener('click', function () { dlg.close(); });
    var data = function () { var o = {}; new FormData(form).forEach(function (v, n) { if (n !== 'fld_7q') o[n] = String(v).slice(0, 800); }); return o; };
    var send = function () {
      if (sending) return;
      if (form.fld_7q.value) { finish('Thank you. We will be in touch.', false); return; }                  // the hidden trap field was filled: a robot (a real visitor never sees it); it gets a thank-you and nothing is sent
      if (Date.now() - opened < 2500) { err.textContent = 'One moment, then press Send again.'; return; }          // far too fast for a person: ask again instead of pretending it was sent
      var d = data();
      if (A.mode === 'demo') { finish('This is how a visitor applies. On the live website, the application goes straight to the coach\'s email and they reply to the visitor.', true); return; }
      if (A.mode === 'mail' && A.email) {
        var body = Object.keys(d).map(function (n) { return n + ': ' + d[n]; }).join('\n');
        location.href = 'mailto:' + A.email + '?subject=' + encodeURIComponent('Coaching application from ' + (d.name || '')) + '&body=' + encodeURIComponent(body);
        finish('Your email app opened with the application. Press Send there to finish.'); return;
      }
      if (A.mode !== 'send' || !A.url) { finish('Please message the coach on Instagram to apply.'); return; }
      sending = true; next.disabled = true; next.textContent = 'Sending…';
      fetch(A.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'apply', site: A.site, fields: d }) })
        .then(function () { finish('The coach has your application and will reply to ' + (d.email || 'you') + ' soon.'); })
        .catch(function () { err.textContent = 'It could not be sent. Check your connection and press Send again.'; })
        .then(function () { sending = false; next.disabled = false; if (!done.hidden) return; next.textContent = 'Send application'; });
    };
    next.addEventListener('click', function () { if (!ok(k)) return; if (k < steps.length - 1) show(k + 1); else send(); });
    back.addEventListener('click', function () { if (k > 0) show(k - 1); });
    form.addEventListener('submit', function (e) { e.preventDefault(); next.click(); });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'checkbox') { e.preventDefault(); next.click(); } });
    dlg.querySelectorAll('.ap-opt input').forEach(function (r) { r.addEventListener('change', function () { err.textContent = ''; setTimeout(function () { if (k < steps.length - 1 && ok(k)) show(k + 1); }, 220); }); });
    if (location.hash === '#apply') open();
  }

  // hero photo drifts slowly (skipped when the person asked for less motion)
  var hp = document.querySelector('.t-hero-photo img');
  if (hp && document.documentElement.classList.contains('anim')) addEventListener('scroll', function () { if (scrollY < innerHeight) hp.style.transform = 'translateY(' + (scrollY * .12) + 'px) scale(1.06)'; }, { passive: true });
})();
