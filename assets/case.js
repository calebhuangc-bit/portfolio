/* Case-study motion: quiet, matches the gallery home */
(function () {
  // lightbox (works without GSAP)
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var big = lb.querySelector('img');
    var close = function () { lb.hidden = true; big.removeAttribute('src'); document.documentElement.style.overflow = ''; if (window.Lab && Lab.lenis) Lab.lenis.start(); };
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.tagName === 'IMG' && t.dataset.full) { big.src = t.dataset.full; big.alt = t.alt; lb.hidden = false; document.documentElement.style.overflow = 'hidden'; if (window.Lab && Lab.lenis) Lab.lenis.stop(); }
      else if (!lb.hidden && lb.contains(t)) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
  }
  if (!window.gsap || !window.Lab || Lab.reduce) return;

  // banner + intro on load
  var banner = document.querySelector('.banner'), bimg = banner && banner.querySelector('img');
  var titleLines = document.querySelectorAll('.intro .line > span');
  gsap.set(titleLines, { yPercent: 110 });
  gsap.set('.intro .fade', { autoAlpha: 0, y: 12 });
  if (banner) gsap.set(banner, { clipPath: 'inset(0% 0% 100% 0%)' });
  gsap.set('.top', { autoAlpha: 0 });
  addEventListener('lab:ready', function () {
    var tl = gsap.timeline();
    if (banner) tl.to(banner, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0)
      .from(bimg, { scale: 1.15, duration: 1.8, ease: 'expo.out' }, 0.2);
    tl.to('.top', { autoAlpha: 1, duration: 0.8 }, 0.3)
      .to(titleLines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.55)
      .to('.intro .fade', { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, 0.75);
  });
  if (bimg) gsap.to(bimg, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: banner, start: 'top top', end: 'bottom top', scrub: true } });

  // blocks rise in once
  gsap.utils.toArray('[data-r]').forEach(function (el) {
    gsap.from(el, { y: 28, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // figures unveil (same motion as the home page)
  gsap.utils.toArray('.frame').forEach(function (f) {
    var img = f.querySelector('img');
    var st = { trigger: f, start: 'top 96%', end: 'top 55%', scrub: 0.6 };
    gsap.fromTo(f, { clipPath: 'inset(12% 6% 0% 6% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)', ease: 'none', scrollTrigger: st });
    gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: st });
  });

  // persona photos pop in one after another
  gsap.utils.toArray('.people').forEach(function (p) {
    gsap.from(p.children, { y: 24, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 88%', once: true } });
  });

  // numbers count up
  gsap.utils.toArray('.stats b[data-to]').forEach(function (b) {
    var to = parseFloat(b.dataset.to), pre = b.dataset.pre || '', suf = b.dataset.suf || '', o = { v: 0 };
    ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: function () {
      gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: function () { b.firstChild.nodeValue = pre + Math.round(o.v) + suf; } });
    } });
  });
})();
