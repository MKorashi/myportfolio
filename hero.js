(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Name: letters change colour as the cursor passes ----
  var name = document.querySelector('.name');
  if (name) {
    var text = name.getAttribute('data-text');
    var letters = [];
    text.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? '\u00A0' : c;
      name.appendChild(s);
      letters.push(s);
    });

    function reset() {
      letters.forEach(function (l) { l.style.color = ''; });
    }
    function onMove(x, y) {
      letters.forEach(function (l) {
        var r = l.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var d = Math.hypot(x - cx, (y - cy) * .6);
        l.style.color = d < 80 ? 'var(--accent)' : '';
      });
    }
    if (!reduce) {
      name.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); });
      name.addEventListener('mouseleave', reset);
      name.addEventListener('touchmove', function (e) { var t = e.touches[0]; onMove(t.clientX, t.clientY); }, { passive: true });
      name.addEventListener('touchend', reset);
    }
  }

  // ---- Photo: tilt toward the cursor, swap photo, sprinkle sparkles ----
  var tilt = document.querySelector('.tilt');
  if (tilt && !reduce) {
    var inner = tilt.querySelector('.tilt-inner');
    var last = 0;
    var star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/></svg>';
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = 'rotateY(' + (px * 18).toFixed(1) + 'deg) rotateX(' + (-py * 18).toFixed(1) + 'deg) scale(1.04)';
      var now = Date.now();
      if (now - last > 70) {
        last = now;
        var sp = document.createElement('span');
        sp.className = 'spark';
        sp.innerHTML = star;
        sp.style.left = (e.clientX - r.left) + 'px';
        sp.style.top = (e.clientY - r.top) + 'px';
        var a = Math.random() * Math.PI * 2, dist = 24 + Math.random() * 30;
        sp.style.setProperty('--dx', Math.cos(a) * dist + 'px');
        sp.style.setProperty('--dy', Math.sin(a) * dist + 'px');
        var sz = 10 + Math.random() * 14;
        sp.style.width = sp.style.height = sz + 'px';
        tilt.appendChild(sp);
        setTimeout(function () { sp.remove(); }, 850);
      }
    });
    tilt.addEventListener('mouseleave', function () { inner.style.transform = ''; });
  }

  // ---- Greeting: Hi, Hallo, Ahlan, changing every 4 seconds ----
  var greetings = document.querySelectorAll('.hi .g');
  if (greetings.length > 1 && !reduce) {
    var gi = 0;
    setInterval(function () {
      greetings[gi].classList.remove('on');
      gi = (gi + 1) % greetings.length;
      greetings[gi].classList.add('on');
    }, 4000);
  }
})();
