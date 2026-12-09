import { prefersReducedMotion } from './smooth-scroll.js';

const SINGLE_REVEAL_SELECTOR = '.reveal, .reveal-left, .reveal-right, .reveal-scale';
let revealObserver = null;

function collectRevealTargets() {
  const singles = Array.from(document.querySelectorAll(SINGLE_REVEAL_SELECTOR));
  const staggerItems = Array.from(document.querySelectorAll('.stagger > *'));
  return { singles, staggerItems };
}

function revealAllImmediately() {
  const { singles, staggerItems } = collectRevealTargets();
  singles.forEach((el) => el.classList.add('visible'));
  document.querySelectorAll('.stagger').forEach((grid) => grid.classList.add('visible'));
  staggerItems.forEach((el) => el.classList.add('visible'));
}

function markVisible(el, delayMs) {
  if (delayMs > 0) {
    el.style.transitionDelay = delayMs + 'ms';
    const clearDelay = () => {
      el.style.transitionDelay = '';
    };
    const onTransformEnd = (event) => {
      if (event.target === el && event.propertyName === 'transform') {
        el.removeEventListener('transitionend', onTransformEnd);
        clearDelay();
      }
    };
    el.addEventListener('transitionend', onTransformEnd);
    setTimeout(() => {
      el.removeEventListener('transitionend', onTransformEnd);
      clearDelay();
    }, delayMs + 950);
  }
  el.classList.add('visible');
  if (revealObserver) {
    revealObserver.unobserve(el);
  }
}

export function refreshScrollReveals() {
  const { singles, staggerItems } = collectRevealTargets();
  const candidates = [...singles, ...staggerItems];

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealAllImmediately();
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        if (!intersecting.length) return;

        let staggerWaveIdx = 0;
        intersecting.forEach((entry) => {
          const el = entry.target;
          const isStaggerChild = el.parentElement && el.parentElement.classList.contains('stagger');
          const delayMs = isStaggerChild ? Math.min(staggerWaveIdx++, 4) * 115 : 0;
          markVisible(el, delayMs);
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -50px 0px' }
    );
  }

  const vh = window.innerHeight || 900;
  candidates.forEach((el) => {
    if (el.classList.contains('visible')) return;
    if (getComputedStyle(el).display === 'none') return;

    const rect = el.getBoundingClientRect();
    if (rect.height > 0 && rect.top < vh - 30 && rect.bottom > 0) {
      const isStaggerChild = el.parentElement && el.parentElement.classList.contains('stagger');
      const idx = isStaggerChild ? Array.from(el.parentElement.children).indexOf(el) % 4 : 0;
      markVisible(el, isStaggerChild ? idx * 95 : 0);
    } else {
      revealObserver.observe(el);
    }
  });
}

function initScrollReveals() {
  refreshScrollReveals();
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
