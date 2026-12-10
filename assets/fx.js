/* The Hyp Engine - fx layer (v1)
   Extra motion on top of site.js. Everything here is decorative, pointer/scroll driven,
   and switched off under prefers-reduced-motion. Needs GSAP + ScrollTrigger (optional). */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = typeof gsap !== 'undefined';
  var hasST = hasGsap && typeof ScrollTrigger !== 'undefined';
  if (hasST) { try { gsap.registerPlugin(ScrollTrigger); } catch (e) {} }

  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- 1. Aurora: slow drifting colour behind services + CTA (CSS-animated, transform only) ---- */
  $$('.services, .cta').forEach(function (sec) {
    var a = document.createElement('div');
    a.className = 'fx-aurora';
    a.setAttribute('aria-hidden', 'true');
    a.innerHTML = '<i></i><i></i><i></i>';
    sec.insertBefore(a, sec.firstChild);
  });

  /* ---- 2. Flashlight: pointer lights the nearest card surface + rim ---- */
  var cards = $$('.panel:not(.more), .manifesto-card, .faq-item');
  cards.forEach(function (c) {
    var l = document.createElement('span');
    l.className = 'fx-light';
    l.setAttribute('aria-hidden', 'true');
    c.appendChild(l);
  });
  if (fine && !reduce && cards.length) {
    var px = -9999, py = -9999, queued = false, RADIUS = 240;
    var paint = function () {
      queued = false;
      var rects = cards.map(function (c) { return c.getBoundingClientRect(); });
      cards.forEach(function (c, i) {
        var r = rects[i], x = px - r.left, y = py - r.top;
        var dx = Math.max(0, -x, x - r.width), dy = Math.max(0, -y, y - r.height);
        if (Math.hypot(dx, dy) < RADIUS) {
          c.style.setProperty('--fx-x', x.toFixed(1) + 'px');
          c.style.setProperty('--fx-y', y.toFixed(1) + 'px');
          c.classList.add('fx-lit');
        } else { c.classList.remove('fx-lit'); }
      });
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; queue(); }, { passive: true });
    window.addEventListener('scroll', function () { if (px > -9000) queue(); }, { passive: true });
    document.addEventListener('pointerleave', function () { px = py = -9999; queue(); });
  }

  /* ---- 3. Count-up on About stats ("7+", "48hr"; "Wk 1" has no leading number, left alone) ---- */
  $$('.about-stat-num').forEach(function (el) {
    var m = /^(\d+)(.*)$/.exec(el.textContent.trim());
    if (!m || reduce) return;
    var end = parseInt(m[1], 10), tail = m[2];
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.style.fontVariantNumeric = 'tabular-nums';
    var run = function () {
      var o = { v: 0 };
      if (hasGsap) {
        gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v) + tail; } });
      } else { el.textContent = end + tail; }
    };
    el.textContent = '0' + tail;
    if (hasST) ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: run });
    else run();
  });

  /* ---- 4. Draw-in: section labels and the About highlight, once, when they scroll into view ---- */
  var drawers = $$('.about-label, .eyebrow, .about-heading');
  if (reduce || !('IntersectionObserver' in window)) {
    drawers.forEach(function (d) { d.classList.add('fx-in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    drawers.forEach(function (d) { io.observe(d); });
  }

  if (reduce || !hasST) return;

  /* ---- 5. Process: the dashed line fills with signal colour as you scroll; each step lights in turn ---- */
  var track = document.querySelector('.process-track');
  if (track) {
    var stages = $$('.stage', track);
    ScrollTrigger.create({
      trigger: track, start: 'top 75%', end: 'bottom 55%', scrub: 0.4,
      onUpdate: function (self) {
        track.style.setProperty('--line', self.progress.toFixed(3));
        stages.forEach(function (s, i) {
          s.classList.toggle('is-on', self.progress >= i / stages.length + 0.04);
        });
      }
    });
  }

  /* ---- 6. Featured video frame opens up as it arrives ---- */
  var media = document.querySelector('.featured-media');
  if (media) {
    gsap.fromTo(media, { clipPath: 'inset(9% 7% round 44px)' },
      { clipPath: 'inset(0% 0% round 24px)', ease: 'none',
        scrollTrigger: { trigger: media, start: 'top 92%', end: 'top 30%', scrub: true } });
    var vid = media.querySelector('video');
    if (vid) gsap.fromTo(vid, { scale: 1.16 },
      { scale: 1, ease: 'none', scrollTrigger: { trigger: media, start: 'top 92%', end: 'bottom 40%', scrub: true } });
  }
})();
