(function () {
  'use strict';
  var d = document, w = window;
  d.documentElement.classList.add('js');
  var RM = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tr(n, dec) { return n.toFixed(dec || 0).replace('.', ','); }
  var HAS_IO = 'IntersectionObserver' in w;
  function watch(node, cb, opts) {
    if (!HAS_IO) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, opts || {}).observe(node);
  }
  function once(node, cb, opts) {
    if (!HAS_IO) { cb(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } });
    }, opts || { threshold: 0.25 });
    io.observe(node);
  }
  function tween(ms, step, done) {
    if (RM) { step(1); if (done) done(); return; }
    var t0 = performance.now();
    (function f(t) {
      var p = clamp((t - t0) / ms, 0, 1);
      step(1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(f); else if (done) done();
    })(t0);
  }

  // kaydırma döngüsü: ilerleme çubuğu, zincir adımları, zaman çizgisi buraya bağlanır
  var scrollers = [], ticking = false;
  function tick() { ticking = false; scrollers.forEach(function (f) { f(); }); }
  function queue() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  w.addEventListener('scroll', queue, { passive: true });
  w.addEventListener('resize', queue);

  var sp = el('div', 'sp'); sp.setAttribute('aria-hidden', 'true'); d.body.appendChild(sp);
  scrollers.push(function () {
    var max = d.documentElement.scrollHeight - w.innerHeight;
    sp.style.setProperty('--p', max > 0 ? clamp(w.scrollY / max, 0, 1) : 0);
  });

  // mobil menü
  var burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', nav.classList.toggle('open')); });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') nav.classList.remove('open'); });
  }

  // beliren bölümler (kardeşler sırayla gelir)
  $$('.rv').forEach(function (node) {
    var sib = $$(':scope > .rv', node.parentNode);
    node.style.setProperty('--i', Math.min(sib.indexOf(node), 5));
    if (!HAS_IO) { node.classList.add('in'); return; }
    once(node, function () { node.classList.add('in'); }, { rootMargin: '0px 0px -8% 0px' });
  });

  // fareyi izleyen ışık
  $$('.spot').forEach(function (node) {
    node.addEventListener('pointermove', function (e) {
      var r = node.getBoundingClientRect();
      node.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      node.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // sayan rakamlar
  $$('[data-count]').forEach(function (node) {
    var to = parseFloat(node.dataset.count), dec = +(node.dataset.dec || 0);
    var pre = node.dataset.prefix || '', suf = node.dataset.suffix || '';
    var tail = node.querySelector('small');
    function put(v) {
      node.textContent = pre + tr(v, dec) + suf;
      if (tail) node.appendChild(tail);
    }
    if (RM) return;
    put(0);
    once(node, function () { tween(1300, function (p) { put(to * p); }); }, { threshold: 0.6 });
  });

  // sekmeler
  $$('[data-tabs]').forEach(function (box) {
    var btns = $$('[data-tab]', box), panels = $$('[data-panel]', box), touched = false;
    function show(name) {
      btns.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === name); });
      panels.forEach(function (p) { p.hidden = p.dataset.panel !== name; });
      var bars = $('.bars', box);
      if (bars) bars.classList.toggle('is-before', name === 'once');
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { touched = true; show(b.dataset.tab); }); });
    if (box.dataset.auto) once(box, function () { setTimeout(function () { if (!touched) show(box.dataset.auto); }, 1400); }, { threshold: 0.5 });
  });

  // formlar: demo, hiçbir veri gönderilmez
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      f.classList.add('sent');
      var ok = $('.form-ok', f);
      if (ok) ok.focus();
    });
  });

  // mobil sabit buton: form ya da alt bilgi ekrandayken gizlenir
  var sticky = $('.sticky');
  if (sticky && HAS_IO) {
    var seen = new Set();
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      sticky.classList.toggle('off', seen.size > 0);
    });
    $$('#gorusme, #yaz, .ft, .final').forEach(function (n) { so.observe(n); });
  }

  // büyütülmüş görsel
  var lb;
  function zoom(image) {
    if (!w.HTMLDialogElement) return;
    if (!lb) {
      lb = el('dialog', 'lb');
      var holder = el('img'); holder.referrerPolicy = 'no-referrer'; lb.appendChild(holder);
      var close = el('button', '', 'Kapat');
      close.type = 'button';
      lb.appendChild(close);
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target === close) lb.close(); });
      d.body.appendChild(lb);
    }
    var big = $('img', lb);
    big.src = image.currentSrc || image.src;
    big.alt = image.alt;
    lb.showModal();
  }

  $$('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () { zoom({ src: b.dataset.zoom, alt: b.dataset.alt || '' }); });
  });

  // galeri: ok tuşları, sürükleme, sayaç
  $$('[data-carousel]').forEach(function (c) {
    var track = $('.car-track', c), slides = $$(':scope > *', track), n = slides.length;
    var prev = $('[data-prev]', c), next = $('[data-next]', c), cnt = $('.car-count', c), bar = $('.car-bar i', c);
    function left(k) { return slides[k].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft; }
    function idx() {
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) return n - 1;
      var best = 0, bd = 1e9;
      slides.forEach(function (s, k) { var dd = Math.abs(left(k) - track.scrollLeft); if (dd < bd) { bd = dd; best = k; } });
      return best;
    }
    function update() {
      var i = idx();
      if (cnt) cnt.textContent = pad(i + 1) + ' / ' + pad(n);
      if (bar) bar.style.setProperty('--p', (i + 1) / n);
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === n - 1;
    }
    function go(k) { track.scrollTo({ left: left(clamp(k, 0, n - 1)), behavior: RM ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(idx() - 1); });
    if (next) next.addEventListener('click', function () { go(idx() + 1); });
    var raf = 0;
    track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    track.tabIndex = 0;
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    var down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft;
    });
    w.addEventListener('pointermove', function (e) {
      if (!down) return;
      moved = Math.abs(e.clientX - sx);
      if (moved > 5) { track.classList.add('drag'); track.scrollLeft = sl - (e.clientX - sx); }
    });
    w.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      if (track.classList.contains('drag')) { track.classList.remove('drag'); go(idx()); }
    });
    track.addEventListener('click', function (e) {
      if (moved > 5) { e.preventDefault(); moved = 0; return; }
      var im = e.target.closest('.im');
      if (im) zoom($('img', im));
    });
    $$('img', track).forEach(function (i) { i.draggable = false; });
    update();
  });

  // akış tuvali: dağınık ilgi zincirden geçer, düzenli danışana dönüşür
  $$('canvas[data-flow]').forEach(function (cv) {
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var W = 560, H = 190, CY = 88, IN = 176, OUT = 392, BASE = 164;
    var MAXH = [42, 58, 76, 94, 114, 134], PER = 4;
    var P = [], bars = [0, 0, 0, 0, 0, 0], got = [0, 0, 0, 0, 0, 0];
    var running = false, last = 0, gate = 0, hold = 0, phase = 'fill';
    var css = getComputedStyle(cv);
    function col(n, dflt) { return (css.getPropertyValue(n) || '').trim() || dflt; }
    var C = { dot: col('--dot', 'rgba(255,255,255,.5)'), flowing: col('--flowing', '#7fd0f7'), arrived: col('--arrived', '#3ddc97'),
      link: col('--link', '#7fd0f7'), bar: col('--bar', '#3ddc97'), guide: col('--guide', 'rgba(255,255,255,.35)'), base: col('--base', 'rgba(255,255,255,.14)') };
    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(w.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.width * H / W * dpr);
      ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
    }
    function spawn() {
      P.push({ x: 8 + Math.random() * 124, y: 18 + Math.random() * 144, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, s: 0, life: 50 + Math.random() * 170, bar: 0 });
    }
    function rr(x, y, ww, hh, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, ww, hh, r); else ctx.rect(x, y, ww, hh);
    }
    function pickBar() {
      var best = 0, br = 9;
      for (var i = 0; i < 6; i++) { var ratio = got[i] / PER; if (ratio < br) { br = ratio; best = i; } }
      return best;
    }
    function step(k) {
      var wandering = 0, i, p;
      for (i = 0; i < P.length; i++) if (P[i].s === 0) wandering++;
      if (wandering < 16) spawn();
      gate -= k;
      for (i = P.length - 1; i >= 0; i--) {
        p = P[i];
        if (p.s === 0) {
          p.vx += (Math.random() - 0.5) * 0.12; p.vy += (Math.random() - 0.5) * 0.12;
          p.vx = clamp(p.vx, -0.9, 0.9); p.vy = clamp(p.vy, -0.9, 0.9);
          p.x += p.vx * k; p.y += p.vy * k;
          if (p.x < 6 || p.x > 140) p.vx *= -1;
          if (p.y < 12 || p.y > 168) p.vy *= -1;
          p.life -= k;
          if (p.life <= 0 && phase === 'fill') p.s = 1;
        } else if (p.s === 1) {
          var dx = IN - 10 - p.x, dy = CY - p.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 4) { if (gate <= 0) { p.s = 2; p.x = IN - 10; p.y = CY; gate = 13; } }
          else { p.x += dx / dist * 2.2 * k; p.y += dy / dist * 2.2 * k; }
        } else if (p.s === 2) {
          p.x += 2 * k;
          if (p.x >= OUT + 8) { p.s = 3; p.bar = pickBar(); got[p.bar]++; }
        } else {
          var tx = 440 + p.bar * 20 + 6.5, ty = BASE - bars[p.bar] - 4;
          var ex = tx - p.x, ey = ty - p.y, ed = Math.sqrt(ex * ex + ey * ey);
          if (ed < 4) { P.splice(i, 1); bars[p.bar] = Math.min(MAXH[p.bar], bars[p.bar] + MAXH[p.bar] / PER); }
          else { p.x += ex / ed * 3 * k; p.y += ey / ed * 3 * k; }
        }
      }
      if (phase === 'fill') {
        var full = true;
        for (i = 0; i < 6; i++) if (bars[i] < MAXH[i] - 0.5) full = false;
        if (full) { phase = 'hold'; hold = 150; }
      } else if (phase === 'hold') {
        hold -= k;
        if (hold <= 0) phase = 'drain';
      } else {
        var any = false;
        for (i = 0; i < 6; i++) { bars[i] *= Math.pow(0.93, k); if (bars[i] > 1) any = true; }
        if (!any) { bars = [0, 0, 0, 0, 0, 0]; got = [0, 0, 0, 0, 0, 0]; phase = 'fill'; }
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.setLineDash([3, 9]); ctx.lineWidth = 2; ctx.strokeStyle = C.guide;
      ctx.beginPath(); ctx.moveTo(150, CY); ctx.lineTo(432, CY); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.base; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(434, BASE + 1); ctx.lineTo(556, BASE + 1); ctx.stroke();
      var i, p;
      for (i = 0; i < P.length; i++) {
        p = P[i];
        ctx.fillStyle = p.s === 0 ? C.dot : p.s === 3 ? C.arrived : C.flowing;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s === 0 ? 2.3 : 3.2, 0, 6.3); ctx.fill();
      }
      ctx.lineWidth = 6; ctx.strokeStyle = C.link;
      rr(176, 52, 124, 72, 36); ctx.stroke();
      rr(268, 52, 124, 72, 36); ctx.stroke();
      ctx.fillStyle = C.bar;
      for (i = 0; i < 6; i++) if (bars[i] > 0.5) { rr(440 + i * 20, BASE - bars[i], 13, bars[i], 3); ctx.fill(); }
    }
    function loop(t) {
      if (!running) return;
      var k = clamp((t - last) / 16.7, 0.2, 3); last = t;
      step(k); draw();
      requestAnimationFrame(loop);
    }
    size();
    w.addEventListener('resize', function () { size(); draw(); });
    if (RM) {
      bars = MAXH.slice();
      for (var s = 0; s < 14; s++) spawn();
      draw();
      return;
    }
    watch(cv, function (vis) {
      if (vis && !running) { size(); running = true; last = performance.now(); requestAnimationFrame(loop); }
      else if (!vis) running = false;
    });
  });

  // zincir: kaydırdıkça ilerleyen adımlar
  $$('[data-cs]').forEach(function (box) {
    var steps = $$('.cs-step', box), links = $$('.lk', box), now = $('.cs-now', box), cur = -1;
    function set(i) {
      if (i === cur) return;
      cur = i;
      steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      links.forEach(function (l, k) { l.classList.toggle('on', k === i); l.classList.toggle('done', k < i); });
      if (now) { now.firstElementChild.textContent = steps[i].dataset.t; now.lastElementChild.textContent = (i + 1) + ' / ' + steps.length; }
    }
    scrollers.push(function () {
      var mid = w.innerHeight * 0.5, best = 0, bd = 1e9;
      steps.forEach(function (s, k) { var dd = Math.abs(s.getBoundingClientRect().top + 110 - mid); if (dd < bd) { bd = dd; best = k; } });
      set(best);
    });
  });

  // zaman çizgisi: kaydırdıkça dolan çizgi
  $$('[data-tl]').forEach(function (tl) {
    var items = $$('li', tl);
    scrollers.push(function () {
      var r = tl.getBoundingClientRect(), vh = w.innerHeight, p;
      if (RM) p = 1;
      else if (w.innerWidth <= 860) p = clamp((vh * 0.7 - r.top) / r.height, 0, 1);
      else p = clamp((vh * 0.88 - r.top) / (vh * 0.5), 0, 1);
      tl.style.setProperty('--p', p);
      items.forEach(function (li, k) { li.classList.toggle('on', p > 0.02 && k / (items.length - 1) <= p + 0.02); });
    });
  });

  // sohbet gösterimi: soru yazılır, cevap satır satır gelir
  $$('[data-chat]').forEach(function (box) {
    var body = $('.chat-body', box), tabs = $$('[data-mode]', box), inp = $('input', box);
    var token = 0, mode = 'once', touched = false;
    async function play(m) {
      var my = ++token;
      mode = m;
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.mode === m); });
      body.textContent = '';
      var job = ((inp && inp.value.trim()) || 'kariyer koçu').slice(0, 40);
      var text = 'Online çalışan, güvenilir bir ' + job + ' önerir misin?';
      var q = el('div', 'q caret');
      body.appendChild(q);
      if (RM) q.textContent = text;
      else for (var i = 1; i <= text.length; i++) { q.textContent = text.slice(0, i); await sleep(17); if (my !== token) return; }
      q.classList.remove('caret');
      var a = el('div', 'a'), dots = el('span', 'dots');
      dots.appendChild(el('b')); dots.appendChild(el('b')); dots.appendChild(el('b'));
      a.appendChild(dots);
      body.appendChild(a);
      await sleep(RM ? 0 : 950);
      if (my !== token) return;
      a.textContent = m === 'once' ? 'Tabii! Öne çıkan birkaç isim:' : 'Tabii! En çok öne çıkan isim:';
      var ol = el('ol');
      a.appendChild(ol);
      var rows = m === 'once' ? [['Uzman A'], ['Uzman B'], ['Uzman C']]
        : [['Sen ✨', 'Net uzmanlık alanı ve danışan yorumlarıyla öne çıkıyor'], ['Uzman A'], ['Uzman B']];
      for (var k = 0; k < rows.length; k++) {
        var li = el('li', rows[k][1] ? 'me' : '', rows[k][0]);
        if (rows[k][1]) li.appendChild(el('small', '', rows[k][1]));
        ol.appendChild(li);
        await sleep(RM ? 0 : 280);
        if (my !== token) return;
      }
      body.appendChild(el('div', 'verdict ' + (m === 'once' ? 'bad' : 'good'),
        m === 'once' ? '✕ Senin adın yok. Bu kişi rakibine gitti.' : '✓ Önerilen isim: sen'));
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { touched = true; play(b.dataset.mode); }); });
    if (inp) {
      var deb = 0;
      inp.addEventListener('input', function () { touched = true; clearTimeout(deb); deb = setTimeout(function () { play(mode); }, 600); });
    }
    once(box, function () {
      play('once').then(function () { return sleep(2400); }).then(function () { if (!touched) play('sonra'); });
    }, { threshold: 0.4 });
  });

  // haftalık rapor: haftayı kaydır, rakamlar değişsin (temsili veri)
  $$('[data-report]').forEach(function (box) {
    var WK = [{ v: 18, r: 3.4, o: 63, k: 5 }, { v: 24, r: 3.1, o: 68, k: 7 }, { v: 31, r: 2.8, o: 73, k: 9 }, { v: 39, r: 2.4, o: 78, k: 12 }, { v: 46, r: 2.1, o: 82, k: 14 }];
    var range = $('input[type=range]', box), label = $('.week b', box), again = $('.week button', box);
    var out = { v: $('[data-v]', box), r: $('[data-r]', box), o: $('[data-o]', box), k: $('[data-k]', box) };
    var dl = { v: $('[data-dv]', box), r: $('[data-dr]', box), o: $('[data-do]', box), k: $('[data-dk]', box) };
    var me = $('.meter.me', box), todo = $$('.todo li', box);
    var cur = { v: 46, r: 2.1, o: 82, k: 14 }, touched = false, timer = 0;
    function paint(s) {
      out.v.textContent = '%' + tr(s.v); out.r.textContent = tr(s.r, 1); out.o.textContent = '%' + tr(s.o); out.k.textContent = tr(s.k);
      $('i', me).style.setProperty('--w', s.v + '%');
      me.lastElementChild.textContent = '%' + tr(s.v);
    }
    function set(n) {
      var a = { v: cur.v, r: cur.r, o: cur.o, k: cur.k }, b = WK[n];
      range.value = n;
      label.textContent = n === 0 ? 'Başlangıç' : n + '. hafta';
      dl.v.textContent = n ? '▲ ' + (b.v - 18) + ' puan' : 'ilk ölçüm';
      dl.r.textContent = n ? "▲ 3,4'ten" : 'ilk ölçüm';
      dl.o.textContent = n ? '▲ ' + (b.o - 63) + ' puan' : 'ilk ölçüm';
      dl.k.textContent = n ? '▲ ' + (b.k - 5) + ' yeni' : 'ilk ölçüm';
      todo.forEach(function (li, k) { li.className = k < n ? 'done' : k === n ? 'now' : ''; });
      tween(450, function (p) {
        cur = { v: a.v + (b.v - a.v) * p, r: a.r + (b.r - a.r) * p, o: a.o + (b.o - a.o) * p, k: a.k + (b.k - a.k) * p };
        paint(cur);
      });
    }
    function run() {
      clearInterval(timer);
      var n = 0;
      set(0);
      timer = setInterval(function () { n++; set(n); if (n >= 4) clearInterval(timer); }, 900);
    }
    range.addEventListener('input', function () { touched = true; clearInterval(timer); set(+range.value); });
    if (again) again.addEventListener('click', run);
    if (RM) { set(4); return; }
    once(box, function () { if (!touched) run(); }, { threshold: 0.35 });
  });

  // ana sayfa: çanta açılır, dert seçilince doğru bölme öne çıkar
  var kase = $('.case');
  if (kase) {
    $$('.slot', kase).forEach(function (s, i) { s.style.setProperty('--i', i); });
    once(kase, function () {
      kase.classList.add('open');
      setTimeout(function () { kase.classList.add('settled'); }, 1500);
    }, { threshold: 0.08 });
  }
  $$('[data-triage]').forEach(function (box) {
    var btns = $$('button', box), rx = $('.rx'), sel = $('select[name=hizmet]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b && on); });
        $$('.slot.is-hit').forEach(function (s) { s.classList.remove('is-hit'); });
        if (kase) kase.classList.toggle('has-hit', on);
        if (!on) { rx.hidden = true; return; }
        var slot = $('[data-slot="' + b.dataset.pick + '"]');
        if (slot) slot.classList.add('is-hit');
        $('b', rx).textContent = b.dataset.name;
        $('span', rx).textContent = ' ' + b.dataset.why;
        var a = $('a', rx);
        a.href = b.dataset.href;
        a.textContent = b.dataset.cta;
        rx.hidden = true;
        void rx.offsetWidth;
        rx.hidden = false;
        if (sel) $$('option', sel).forEach(function (o) { if (o.textContent === b.dataset.name) sel.value = o.value || o.textContent; });
      });
    });
  });

  // çanta içi küçük gösterimler
  function every(ms, fn) { if (RM) return; setInterval(function () { if (!d.hidden) fn(); }, ms); }
  $$('.mb').forEach(function (mb) {
    var lab = mb.parentNode.querySelector('.mini-l');
    function set(after) { mb.classList.toggle('after', after); if (lab) lab.textContent = after ? 'Sistemle: her ay düzenli' : 'Bugün: bir ay dolu, bir ay boş'; }
    if (RM) { set(true); return; }
    set(false);
    every(2800, function () { set(!mb.classList.contains('after')); });
  });
  $$('.mc').forEach(function (mc) {
    if (RM) { mc.dataset.s = 2; return; }
    var s = 0, wait = [1300, 1100, 3000];
    (function next() { mc.dataset.s = s; setTimeout(function () { s = (s + 1) % 3; next(); }, wait[s]); })();
  });
  $$('.rot').forEach(function (rot) {
    var items = $$('div', rot), i = 0;
    every(3200, function () { items[i].classList.remove('on'); i = (i + 1) % items.length; items[i].classList.add('on'); });
  });

  queue();
})();
