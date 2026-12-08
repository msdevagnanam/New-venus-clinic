import { prefersReducedMotion } from './smooth-scroll.js';

function initScrollReveals() {
  const revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger';
  const elements = document.querySelectorAll(revealSelector);
  if (!elements.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 220px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function animateCounterValue(counter) {
  const raw = counter.textContent.trim();
  const match = raw.match(/^(\d+)(.*)$/);
  if (!match || prefersReducedMotion || !('IntersectionObserver' in window)) return;

  const target = parseInt(match[1], 10);
  const suffix = match[2] || '';
  let startTime = null;
  const duration = 900;

  const tick = (timestamp) => {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else counter.textContent = raw;
  };

  const obs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(tick);
        obs.unobserve(counter);
      }
    },
    { threshold: 0.5 }
  );
  obs.observe(counter);
}

export function initAnimations() {
  initScrollReveals();
  document.querySelectorAll('.hero__stat-value, .stat-band__value').forEach(animateCounterValue);
}
