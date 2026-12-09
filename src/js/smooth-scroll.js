export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isTouchOrIOS =
  /iP(ad|hone|od)/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
  window.matchMedia('(pointer: coarse)').matches;

const header = document.getElementById('header');
const backToTopBtn = document.getElementById('backToTop');

let lenisInstance = null;
let isHeaderScrolled = false;
let isBackTopVisible = false;
let cachedMaxScroll = 1;
let lastProgress = -1;
let progressBar = null;
let scrollRafId = 0;

export function getHeaderHeight() {
  return header ? header.offsetHeight : 0;
}

export function getLenis() {
  return lenisInstance;
}

export function measureScrollMetrics() {
  const vh = window.innerHeight || 900;
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
}

function updateHeaderState(y) {
  if (!header) return;
  if (!isHeaderScrolled && y > 48) {
    isHeaderScrolled = true;
    header.classList.add('scrolled');
  } else if (isHeaderScrolled && y < 16) {
    isHeaderScrolled = false;
    header.classList.remove('scrolled');
  }
}

function updateBackToTopState(y) {
  if (!backToTopBtn) return;
  const nextVisible = y > 320;
  if (nextVisible !== isBackTopVisible) {
    isBackTopVisible = nextVisible;
    backToTopBtn.classList.toggle('visible', nextVisible);
  }
}

function updateProgressBar(y) {
  if (!progressBar) return;
  const limit = lenisInstance && lenisInstance.limit > 0 ? lenisInstance.limit : cachedMaxScroll;
  const progress = Math.min(1, Math.max(0, y / Math.max(1, limit)));
  if (Math.abs(progress - lastProgress) >= 0.0005) {
    lastProgress = progress;
    progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  }
}

export function updateScrollEffects(scrollY) {
  const y = typeof scrollY === 'number' ? scrollY : window.scrollY;
  updateHeaderState(y);
  updateBackToTopState(y);
  updateProgressBar(y);
}

function scheduleScrollEffects() {
  if (scrollRafId) return;
  scrollRafId = requestAnimationFrame(() => {
    scrollRafId = 0;
    updateScrollEffects(window.scrollY);
  });
}

export function smoothScrollTo(target, offsetPx, durationSec) {
  if (lenisInstance && !prefersReducedMotion) {
    lenisInstance.scrollTo(target, {
      offset: offsetPx || 0,
      duration: typeof durationSec === 'number' ? durationSec : 0.85,
    });
    return;
  }

  const behavior = prefersReducedMotion ? 'auto' : 'smooth';
  if (typeof target === 'number') {
    window.scrollTo({ top: Math.max(0, target), behavior });
  } else if (target && typeof target.getBoundingClientRect === 'function') {
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + (offsetPx || 0));
    window.scrollTo({ top, behavior });
  }
}

export function syncScrollLayout() {
  measureScrollMetrics();
  if (lenisInstance) {
    if (!lenisInstance.isScrolling) {
      lenisInstance.resize();
    } else if (lenisInstance.dimensions) {
      lenisInstance.dimensions.resize();
    }
  }
  updateScrollEffects(lenisInstance ? lenisInstance.scroll : window.scrollY);
}

function bindAnchorScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      requestAnimationFrame(() => {
        smoothScrollTo(target, -(getHeaderHeight() + 20), 1.05);
      });
    });
  });

  if (window.location.hash && lenisInstance && !prefersReducedMotion) {
    const hashTarget = document.querySelector(window.location.hash);
    if (hashTarget) {
      setTimeout(() => smoothScrollTo(hashTarget, -(getHeaderHeight() + 20), 0.85), 120);
    }
  }
}

export function initSmoothScroll() {
  progressBar = document.querySelector('.scroll-progress');
  if (!progressBar && !prefersReducedMotion) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);
  }

  measureScrollMetrics();
  window.addEventListener('resize', syncScrollLayout, { passive: true });
  window.addEventListener('load', syncScrollLayout);

  if (!prefersReducedMotion && !isTouchOrIOS && typeof window.Lenis === 'function') {
    lenisInstance = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
    });
    window.__lenis = lenisInstance;
    lenisInstance.on('scroll', (e) => updateScrollEffects(e.scroll));
    const raf = (time) => {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } else {
    window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => smoothScrollTo(0, 0, 0.55));
  }

  document.querySelectorAll('details').forEach((det) => {
    det.addEventListener('toggle', () => setTimeout(syncScrollLayout, 60));
  });

  bindAnchorScrolling();
  updateScrollEffects(window.scrollY);
}
