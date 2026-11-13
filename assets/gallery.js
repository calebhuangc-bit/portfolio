/* Gallery motion — body[data-motion] picks how each image arrives: unveil | grow | wipe | rise */
(function () {
  if (!window.gsap || !window.Lab || Lab.reduce) return;
  var motion = document.body.dataset.motion || 'unveil';

  gsap.utils.toArray('.work').forEach(function (w) {
    var media = w.querySelector('.media'), par = w.querySelector('.par'), img = w.querySelector('img');
    var scrub = { trigger: media, start: 'top 98%', end: 'top 40%', scrub: 0.6 };
    if (motion === 'unveil') {
      gsap.fromTo(media, { clipPath: 'inset(18% 9% 0% 9% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none', scrollTrigger: scrub });
      gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: scrub });
    } else if (motion === 'grow') {
      gsap.fromTo(media, { scale: 0.8, borderRadius: 32 }, { scale: 1, borderRadius: 14, ease: 'none', scrollTrigger: scrub });
      gsap.fromTo(img, { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: scrub });
    } else if (motion === 'wipe') {
      var t = { trigger: media, start: 'top 82%' };
      gsap.fromTo(media, { clipPath: 'inset(0% 100% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: t });
      gsap.fromTo(img, { scale: 1.25, xPercent: -5 }, { scale: 1, xPercent: 0, duration: 2, ease: 'expo.out', scrollTrigger: t });
    } else {
      var r = { trigger: media, start: 'top 90%' };
      gsap.fromTo(media, { y: 90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.5, ease: 'expo.out', scrollTrigger: r });
      gsap.fromTo(img, { scale: 1.16 }, { scale: 1, duration: 2.2, ease: 'expo.out', scrollTrigger: r });
    }
    gsap.fromTo(par, { yPercent: -3.5 }, { yPercent: 3.5, ease: 'none', scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true } });

    // captions arrive as whole lines, never letter by letter
    var lines = w.querySelectorAll('.cap .line > span');
    gsap.set(lines, { yPercent: 110 });
    ScrollTrigger.create({ trigger: w.querySelector('.cap'), start: 'top 95%', once: true,
      onEnter: function () { gsap.to(lines, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: motion === 'wipe' ? 0.5 : 0.1 }); } });
  });

  // intro
  var big = document.querySelector('.hero .big');
  var chars = big ? Lab.chars(big) : null;
  var lines = document.querySelectorAll('.hero .line > span');
  var fades = document.querySelectorAll('.hero .fade');
  if (chars) gsap.set(chars, { yPercent: 110 });
  gsap.set(lines, { yPercent: 110 });
  gsap.set(fades, { autoAlpha: 0, y: 14 });
  gsap.set('.top', { autoAlpha: 0 });
  addEventListener('lab:ready', function () {
    var tl = gsap.timeline();
    if (chars) tl.to(chars, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.035 }, 0);
    tl.to(lines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, chars ? 0.35 : 0)
      .to(fades, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.07 }, 0.45)
      .to('.top', { autoAlpha: 1, duration: 0.8 }, 0.2);
  });

  var foot = document.querySelector('.talk .big');
  if (foot) gsap.from(foot, { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: foot, start: 'top 90%' } });
})();
