/* MRECONDEALER home: languages (EN / BM / 中文) and scroll effects. Uses ../fx-kit.js and vendor/gsap. */
(function () {
  const { FX, $, $$ } = MZFX;
  // liquid edge lives at the top of the dark "why" section
  $('#why').insertAdjacentHTML('afterbegin', '<svg class="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path id="wavePath2"/></svg>');
  const I = MZFX.dictI18n({ key: 'mreconLang', dict: window.MR_DICT, patterns: window.MR_PATTERNS, onChange: () => initFX() });
  I.refresh();

  let ctx = null, sparks = null;
  function initFX() {
    if (ctx) ctx.revert();
    if (!FX) return;
    const zh = I.lang === 'zh';
    ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      // hero pinned: copy lifts away, the car drives at you, then a white beam opens onto the next section
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', scrub: .7, pin: true } });
      tl.to('.hero-text', { y: -120, opacity: 0, ease: 'power1.in', duration: .35 }, 0)
        .to('#dots', { opacity: 0, duration: .1 }, 0)
        .fromTo('#car', { '--s': 1, '--ty': '0px' }, { '--s': innerWidth < 700 ? 2.3 : 2.8, '--ty': innerHeight * .2 + 'px', ease: 'power2.in', duration: .7 }, .05)
        .to('.hero .blob', { scale: 1.6, opacity: .9, ease: 'none', duration: .7 }, .05)
        .fromTo('#beam', { clipPath: 'circle(0% at 50% 72%)' }, { clipPath: 'circle(150% at 50% 72%)', ease: 'power2.in', duration: .35 }, .65);

      // terms: headline sets word by word, figures pop in and count
      MZFX.kinetic('#simpleH', { trigger: '.terms', start: 'top 75%', stagger: zh ? .05 : .09 });
      gsap.from('.terms .big', { scale: .4, opacity: 0, duration: .8, stagger: .12, ease: 'back.out(2)', scrollTrigger: { trigger: '.terms', start: 'top 70%' } });
      $$('.terms .cnt').forEach(c => { const o = { v: +c.dataset.from }; gsap.to(o, { v: +c.dataset.to, duration: 1.2, ease: 'power2.out', onUpdate: () => c.textContent = Math.round(o.v),
        scrollTrigger: { trigger: '.terms', start: 'top 70%' } }); });

      // models
      MZFX.kinetic('#modelsH', { trigger: '#models', start: 'top 75%', stagger: zh ? .05 : .08 });

      // why: liquid edge, kinetic heading, reasons slide sideways on wide screens (pop in on small ones)
      MZFX.liquid($('#wavePath2'), '#why', { h: 90, waves: 2.5, amp: 30 });
      MZFX.kinetic('#whyH', { trigger: '#why', start: 'top 70%', stagger: zh ? .05 : .08 });
      mm.add('(min-width: 1001px)', () => {
        const track = $('#whyGrid'), dist = () => Math.max(0, track.scrollWidth - innerWidth * .9);
        const hz = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#why', start: () => 'top ' + MZFX.hb() + 'px', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: s => $('#wbar').style.transform = `scaleX(${s.progress})` } });
        const pop = gsap.fromTo('#whyGrid > div', { y: 70, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .7, ease: 'back.out(1.6)', paused: true });
        ScrollTrigger.create({ trigger: '#whyH', start: 'top 85%', onEnter: () => pop.play(), onLeave: () => pop.progress(1) });
        $$('#whyGrid .n').forEach(n => gsap.fromTo(n, { x: 60 }, { x: -20, ease: 'none', scrollTrigger: { trigger: n.parentNode, containerAnimation: hz, start: 'left right', end: 'right left', scrub: true } }));
      });
      mm.add('(max-width: 1000px)', () => {
        gsap.fromTo('#whyGrid > div', { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, stagger: .06, duration: .6, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#whyGrid', start: 'top 85%' } });
      });

      // story: pinned on wide screens; the car rolls in, the dimension line drops and the step height counts up
      MZFX.kinetic('#storyH', { trigger: '#story', start: 'top 70%', stagger: zh ? .04 : .07 });
      const mmEl = $('#mm'), stepV = $('#storyV'), o = { k: 0 };
      const story = st => gsap.timeline({ scrollTrigger: st })
        .fromTo('#storyCar', { xPercent: 35, opacity: .2 }, { xPercent: 0, opacity: 1, ease: 'power2.out', duration: .5 }, 0)
        .fromTo(o, { k: 0 }, { k: 1, ease: 'none', duration: .5, onUpdate: () => { stepV.style.setProperty('--k', o.k); mmEl.textContent = Math.round(220 * o.k); } }, .35);
      mm.add('(min-width: 1001px)', () => story({ trigger: '#story', start: () => 'center ' + (innerHeight / 2 + MZFX.hb() / 2) + 'px', end: '+=90%', scrub: .6, pin: true, anticipatePin: 1 }));
      mm.add('(max-width: 1000px)', () => story({ trigger: '#storyV', start: 'top 80%', end: 'bottom 50%', scrub: .6 }));

      // tools: content drifts at a different speed from its panel (parallax)
      $$('.tool').forEach((t, i) => gsap.fromTo(t.children, { y: 50 + i * 20 }, { y: -20, ease: 'none', stagger: .02, scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } }));

      // contact: kinetic heading and sparks
      MZFX.kinetic('#contactH', { trigger: '#contact', start: 'top 75%', stagger: zh ? .05 : .09 });
      ScrollTrigger.create({ trigger: '#contact', start: 'top 60%', once: true, onEnter: () => sparks && sparks.burst(60) });
    });
    ScrollTrigger.refresh();
  }

  if (!FX) $('#wavePath2').setAttribute('d', MZFX.wavePath(1, 90));
  MZFX.blob($('#blobPath'), { r: 80, amp: 10, speed: .006 });
  MZFX.particles($('#dust'), { shape: 'dot', colors: ['rgba(255,255,255,.55)', 'rgba(255,255,255,.3)', 'rgba(215,38,30,.6)'], count: innerWidth < 640 ? 18 : 40, dir: 'up', size: [1.5, 3.5], speed: .35 });
  sparks = MZFX.particles($('#sparks'), { shape: 'spark', colors: ['#d7261e', '#ffffff', '#ff6a3d'], count: 0, size: [3, 6], burstFrom: [.5, 1] });
  initFX();
  addEventListener('load', () => FX && ScrollTrigger.refresh());
})();
