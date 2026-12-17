/* video cards: load on first tap, one plays at a time, sound per card */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.rf-reels .reel'));
  function stop(r) {
    var v = r.querySelector('video'), b = r.querySelector('.play');
    v.pause(); v.muted = true; r.classList.remove('playing');
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Pause', 'Play'));
    var s = r.querySelector('.snd'); s.hidden = true; s.setAttribute('aria-pressed', 'false');
  }
  cards.forEach(function (r) {
    var v = r.querySelector('video'), b = r.querySelector('.play'), s = r.querySelector('.snd');
    b.addEventListener('click', function () {
      if (r.classList.contains('playing')) { stop(r); return; }
      cards.forEach(function (o) { if (o !== r && o.classList.contains('playing')) stop(o); });
      if (!v.src) v.src = v.getAttribute('data-src');
      var p = v.play(); if (p && p.catch) p.catch(function () { });
      r.classList.add('playing'); s.hidden = false;
      b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play', 'Pause'));
    });
    s.addEventListener('click', function () {
      var on = s.getAttribute('aria-pressed') !== 'true';
      s.setAttribute('aria-pressed', String(on)); v.muted = !on;
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting && e.target.classList.contains('playing')) stop(e.target); });
    });
    cards.forEach(function (r) { io.observe(r); });
  }
})();
