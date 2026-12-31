'use strict';

(() => {
  const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (coarsePointer || reducedMotion) return;

  const tiltElements = document.querySelectorAll('.collection-card,.product-card');
  tiltElements.forEach((element) => {
    element.addEventListener('mousemove', (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((centerY - y) / centerY) * 3.2;
      const rotateY = ((x - centerX) / centerX) * 3.2;
      element.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
      element.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
      element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    element.addEventListener('mouseleave', () => {
      element.style.transform = '';
    });
  });

  const hero = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');
  hero?.addEventListener('mousemove', (event) => {
    if (!heroContent) return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroContent.style.transform = `translate3d(${x * 8}px,${y * 6}px,0)`;
  });
  hero?.addEventListener('mouseleave', () => {
    if (heroContent) heroContent.style.transform = '';
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    window.requestAnimationFrame(() => {
      const heroOffset = Math.min(window.scrollY * 0.12, 90);
      const heroVideo = document.querySelector('.hero-video');
      if (heroVideo) heroVideo.style.transform = `translateY(${heroOffset}px) scale(1.03)`;
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
})();
