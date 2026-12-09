(function () {
  var box = document.querySelector('.marquee');
  var track = box && box.querySelector('.logos');
  if (!track) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // keeps the static layout from the stylesheet

  box.classList.add('js');
  var x = 0, half = 0, vel = 0, drag = false, lastX = 0, lastT = 0, moved = 0, hover = false, last = performance.now();
  function measure() { half = track.scrollWidth / 2; }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  var base = function () { return half / 80; }; // px per second, one loop in 80s

  function wrap() { if (half) { x = ((x % half) + half) % half; } }
  function frame(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!drag) {
      var target = hover ? 0 : base();
      // glide the speed back to the slow drift after a flick
      vel += (target - vel) * Math.min(1, dt * 2.2);
      x += vel * dt;
    }
    wrap();
    track.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
    requestAnimationFrame(frame);
  }
  vel = base();
  requestAnimationFrame(frame);

  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = true; moved = 0; lastX = e.clientX; lastT = performance.now(); vel = 0;
    box.classList.add('dragging');
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT) / 1000;
    x -= dx; moved += Math.abs(dx);
    vel = -dx / dt * .6 + vel * .4; // px/s in the direction of travel
    lastX = e.clientX; lastT = now;
  });
  function end(e) {
    if (!drag) return;
    drag = false; box.classList.remove('dragging');
    try { box.releasePointerCapture(e.pointerId); } catch (_) {}
    if (Math.abs(vel) > 1600) vel = vel > 0 ? 1600 : -1600;
  }
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  box.addEventListener('mouseenter', function () { hover = true; });
  box.addEventListener('mouseleave', function () { hover = false; });
  // trackpad / shift+wheel sideways scrolling
  box.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x += e.deltaX; vel = e.deltaX * 8; }
  }, { passive: false });
  box.addEventListener('dragstart', function (e) { e.preventDefault(); });
})();
