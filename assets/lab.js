/* Shared motion engine for home previews: GSAP + ScrollTrigger + Lenis */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) root.classList.add('is-reduced');
  var Lab = window.Lab = { reduce: reduce, fine: fine, lang: 'zh' };
  var hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- language ---------- */
  var KEY = 'rh-lang';
  function getLang() { try { return localStorage.getItem(KEY) || 'zh'; } catch (e) { return 'zh'; } }
  function setLang(l) {
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.zh === undefined) el.dataset.zh = el.innerHTML;
      el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.zh;
    });
    root.lang = l === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('.lang').forEach(function (b) { b.textContent = l === 'en' ? '中文' : 'EN'; });
    try { localStorage.setItem(KEY, l); } catch (e) {}
    Lab.lang = l;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  Lab.setLang = setLang;

  /* ---------- helpers ---------- */
  Lab.chars = function (el) {
    var t = el.textContent;
    el.setAttribute('aria-label', t);
    el.innerHTML = '';
    t.split('').forEach(function (c) {
      var o = document.createElement('span'); o.className = 'ch'; o.setAttribute('aria-hidden', 'true');
      var i = document.createElement('span'); i.textContent = c === ' ' ? ' ' : c;
      o.appendChild(i); el.appendChild(o);
    });
    return el.querySelectorAll('.ch > span');
  };
  Lab.lines = function (scope) { return (scope || document).querySelectorAll('.line > span'); };

  /* ---------- smooth scroll ---------- */
  function smooth() {
    if (!hasGsap || reduce || !window.Lenis) return;
    var lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1 });
    Lab.lenis = lenis;
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -40, duration: 1.4 });
      });
    });
  }

  /* ---------- top bar ---------- */
  function topbar() {
    var t = document.querySelector('.top'); if (!t) return;
    var last = 0;
    addEventListener('scroll', function () {
      var y = scrollY;
      t.classList.toggle('is-scrolled', y > 10);
      t.classList.toggle('is-hidden', y > last && y > 240);
      last = y;
    }, { passive: true });
  }

  /* ---------- cursor ---------- */
  function cursor() {
    var c = document.querySelector('.cur');
    if (!c) return;
    if (!fine || !hasGsap) { c.remove(); return; }
    var label = c.querySelector('span');
    gsap.set(c, { xPercent: -50, yPercent: -50 });
    var qx = gsap.quickTo(c, 'x', { duration: 0.5, ease: 'power3' });
    var qy = gsap.quickTo(c, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('mousemove', function (e) { c.classList.add('is-on'); qx(e.clientX); qy(e.clientY); });
    document.addEventListener('mouseleave', function () { c.classList.remove('is-on'); });
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        label.textContent = Lab.lang === 'en' ? (el.dataset.cursorEn || 'View') : (el.dataset.cursor || '查看');
        c.classList.add('is-big');
      });
      el.addEventListener('mouseleave', function () { c.classList.remove('is-big'); });
    });
    document.querySelectorAll('a, button').forEach(function (el) {
      if (el.closest('[data-cursor]') || el.closest('.vs')) return;
      el.addEventListener('mouseenter', function () { c.classList.add('is-link'); });
      el.addEventListener('mouseleave', function () { c.classList.remove('is-link'); });
    });
  }

  /* ---------- magnetic ---------- */
  function magnetic() {
    if (!fine || !hasGsap || reduce) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var s = parseFloat(el.dataset.magnetic) || 0.3;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * s, y: (e.clientY - r.top - r.height / 2) * s, duration: 0.5, ease: 'power3' });
      });
      el.addEventListener('mouseleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)' }); });
    });
  }

  /* ---------- preloader, then intro ---------- */
  function ready() {
    root.classList.add('is-ready');
    window.dispatchEvent(new Event('lab:ready'));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  function preloader() {
    var pre = document.querySelector('.pre');
    if (!pre) { ready(); return; }
    if (!hasGsap || reduce) { pre.remove(); ready(); return; }
    if (Lab.lenis) Lab.lenis.stop();
    var cnt = pre.querySelector('.pre-count'), n = { v: 0 };
    var tl = gsap.timeline();
    tl.from(pre.querySelectorAll('.pre-row > *'), { yPercent: 110, duration: 0.8, ease: 'expo.out', stagger: 0.06 })
      .to(n, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: function () { if (cnt) cnt.textContent = String(Math.round(n.v)).padStart(3, '0'); } }, 0.1)
      .to(pre.querySelectorAll('.pre-row > *'), { yPercent: -110, duration: 0.55, ease: 'power3.in', stagger: 0.04 })
      .to(pre, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, '-=.2')
      .add(function () { if (Lab.lenis) Lab.lenis.start(); ready(); }, '-=.6')
      .add(function () { pre.remove(); });
  }

  /* ---------- boot ---------- */
  function boot() {
    setLang(getLang());
    document.querySelectorAll('.lang').forEach(function (b) {
      b.addEventListener('click', function () { setLang(Lab.lang === 'en' ? 'zh' : 'en'); });
    });
    smooth(); topbar(); cursor(); magnetic(); preloader();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
