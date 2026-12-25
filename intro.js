/* Opening animation: the Rice Fitness mark flies in, assembles, then bursts open onto the page (same effect as the client packages page).
   Plays once per browser tab, never with "reduce motion", never when the address has a #link. A click, key press or scroll skips it. */
(function () {
  var root = document.documentElement, box = document.getElementById('rfIntro'), logo = document.getElementById('rfLogo');
  if (!box || !logo) return;
  function done() { root.classList.remove('rf-intro-on'); if (box.parentNode) box.parentNode.removeChild(box); }
  if (!root.classList.contains('rf-intro-on')) { done(); return; }
  try { sessionStorage.setItem('rf_intro', '1'); } catch (e) {}

  var P = ['0,0 443,0 539,162 443,325 527,463 373,463 283,325 194,325 116,192 379,192 396,162 381,135 79,135', '505,1 1004,1 925,135 582,135', '577,190 893,190 813,325 676,325 594,463 504,325'], N = 10, h = '';
  P.forEach(function (p) {
    h += '<div class="rf-part">';
    for (var i = 0; i < N; i++) h += '<svg viewBox="0 0 1004 463" style="transform:translateZ(' + (i * 3.6 - 16) + 'px)"><polygon points="' + p + '" fill="' + (i === N - 1 ? '#fff' : 'hsl(173 ' + (70 - i) + '% ' + (14 + i * 2.4) + '%)') + '"/></svg>';
    h += '</div>';
  });
  logo.innerHTML = h;

  var moved = false, alive = true, opened = false;
  function sway(t) { if (!alive) return; if (!moved) { logo.style.setProperty('--ry', Math.sin(t / 1500) * 24 + 'deg'); logo.style.setProperty('--rx', Math.cos(t / 1900) * 9 + 'deg'); } requestAnimationFrame(sway); }
  requestAnimationFrame(sway);
  addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || opened) return; moved = true; logo.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 56) + 'deg'); logo.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 34) + 'deg'); });

  function open() {
    if (opened) return; opened = true;
    box.classList.add('open');
    setTimeout(function () { root.classList.add('rf-go'); }, 420);          // the hero text and photo start moving as the cover goes away
    setTimeout(function () { alive = false; done(); }, 1500);
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, open, { once: true, passive: true }); });
  setTimeout(open, 2600);
  setTimeout(function () { alive = false; done(); }, 6000);                  // safety: never stay on screen
})();
