'use strict';

(() => {
  document.body.classList.add('loading');
  document.body.classList.add('page-transition-in');

  const loader = document.getElementById('luxuryLoader');
  const finishLoading = () => {
    loader?.classList.add('loaded');
    document.body.classList.remove('loading');
  };
  window.addEventListener('load', () => setTimeout(finishLoading, 420), { once: true });
  setTimeout(finishLoading, 1400);

  const revealTargets = document.querySelectorAll(
    '.intro,.section-heading,.collection-card,.product-card,.benefit-grid article,.showroom,.newsletter,.footer-newsletter,.footer-premium,.footer-trust,.category-hero-content,.category-shop'
  );
  revealTargets.forEach((element) => element.classList.add('reveal-3d'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${Math.min(index * 70, 280)}ms`;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    document.querySelectorAll('.reveal-3d').forEach((element) => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal-3d').forEach((element) => element.classList.add('is-visible'));
  }

  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    heroVideo.playbackRate = 0.92;
  }
})();
