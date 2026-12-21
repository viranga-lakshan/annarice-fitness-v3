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

  // book a consultation (step 1: pick a time, step 2: booked + name/email sent to Anna). The calendar is only loaded when the popup is opened.
  var bk = document.getElementById('book');
  if (bk && bk.showModal) {
    var b0 = bk.querySelector('.bk-0'), b1 = bk.querySelector('.bk-1'), b2 = bk.querySelector('.bk-2'), li = bk.querySelectorAll('.bk-steps li'), from = null;
    var fm = bk.querySelector('.bk-send'), er = bk.querySelector('.bk-err'), sb = fm.querySelector('button');
    var step = function (n) { b0.hidden = n !== 0; b1.hidden = n !== 1; b2.hidden = n !== 2; for (var q = 0; q < li.length; q++) li[q].classList.toggle('on', q === n); };
    // the calendar is loaded early (when the programs come near, or when a button is about to be pressed), so the popup opens ready
    var warm = function () { var f = bk.querySelector('iframe[data-src]'); if (!f || f.getAttribute('src')) return; f.addEventListener('load', function () { f.parentNode.classList.add('ready'); }); f.src = f.getAttribute('data-src'); };
    var near = document.getElementById('programs');
    if (near && 'IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); setTimeout(warm, 600); } }, { rootMargin: '600px 0px' }).observe(near);
    ['pointerover', 'touchstart', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('[data-book]')) warm(); }, { passive: true }); });
    // a main button (Book a consultation / Book now) brings the visitor to the three options and points them out
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('a[data-cta][href="#programs"]'); if (!c) return;
      var s = document.getElementById('programs'); if (!s) return;
      warm(); s.classList.remove('pick'); void s.offsetWidth; s.classList.add('pick'); setTimeout(function () { s.classList.remove('pick'); }, 3200);
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-book]'); if (!t) return;
      from = t; fm.reset(); er.hidden = true; sb.disabled = false; sb.textContent = 'Continue to the calendar'; var pn = t.getAttribute('data-book'); bk.querySelector('.bk-prog').textContent = pn; bk.querySelector('.bk-prog3').textContent = pn; bk.querySelector('.bk-prog4').textContent = pn; step(0);
      warm();
      bk.showModal();
    });
    bk.querySelector('.bk-next').addEventListener('click', function () { step(2); b2.focus(); document.dispatchEvent(new CustomEvent('rf:selfbooked', { detail: { program: bk.querySelector('.bk-prog').textContent } })); });
    bk.querySelector('.bk-back').addEventListener('click', function () { step(1); });
    bk.querySelector('.bk-done').addEventListener('click', function () { bk.close(); });
    // details first: name + email + program are emailed to Anna right away (the calendar form cannot carry the program), then the calendar opens
    var extra = function (o) { ['phone', 'goal', 'experience', 'start'].forEach(function (k) { var v = (fm.elements[k].value || '').trim(); if (v) o[k] = v; }); return o; };
    fm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nm = fm.elements.name.value.trim(), em = fm.elements.email.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(em)) { er.textContent = 'Please enter a valid email.'; er.hidden = false; fm.elements.email.focus(); return; }
      er.hidden = true; sb.disabled = true; sb.textContent = 'Sending';
      var go = function () { step(1); document.dispatchEvent(new CustomEvent('rf:lead', { detail: { program: bk.querySelector('.bk-prog').textContent } })); },
        fail = function () { sb.disabled = false; sb.textContent = 'Continue to the calendar'; er.textContent = 'Could not send. Check your connection and try again.'; er.hidden = false; };
      var body = JSON.stringify({ action: 'apply', site: bk.getAttribute('data-site'), fields: extra({ name: nm || em, email: em, consent: 'yes', note: 'Chose this program and is opening the booking calendar: ' + bk.querySelector('.bk-prog').textContent }) });
      try { fetch(bk.getAttribute('data-apply'), { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).then(go, fail); } catch (x) { go(); }
    });
    bk.querySelector('.ap-x').addEventListener('click', function () { bk.close(); });
    bk.addEventListener('click', function (e) { if (e.target === bk) bk.close(); });
    bk.addEventListener('close', function () { if (from && from.focus) from.focus(); });
  }
})();
