import { prefersReducedMotion } from './smooth-scroll.js';

function initSlider(sliderEl) {
  const sectionEl = sliderEl.closest('.testimonials') || sliderEl.parentElement;
  const trackEl = sliderEl.querySelector('.testimonial-slider__track');
  const dotsWrap = sliderEl.querySelector('.testimonial-slider__dots');
  const prevBtn = sectionEl?.querySelector('#testimonialPrev, [data-slider-prev]');
  const nextBtn = sectionEl?.querySelector('#testimonialNext, [data-slider-next]');
  if (!trackEl) return;

  const slides = Array.from(trackEl.querySelectorAll('.testimonial-slider__slide'));
  let currentIndex = 0;
  let autoplayTimer = null;
  let touchStartX = 0;
  let touchStartY = 0;

  const getVisibleCount = () => (window.innerWidth <= 720 ? 1 : 2);
  const getMaxIndex = () => Math.max(0, slides.length - getVisibleCount());

  const syncTrack = () => {
    const maxIdx = getMaxIndex();
    currentIndex = Math.max(0, Math.min(currentIndex, maxIdx));
    const baseOffset = slides[0] ? slides[0].offsetLeft : 0;
    const targetSlide = slides[currentIndex];
    const offset = targetSlide ? targetSlide.offsetLeft - baseOffset : 0;
    trackEl.style.transform = 'translate3d(-' + offset + 'px, 0, 0)';

    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.testimonial-slider__dot').forEach((dot, idx) => {
      const active = idx === currentIndex;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-pressed', String(active));
    });
  };

  const goToSlide = (idx) => {
    const maxIdx = getMaxIndex();
    currentIndex = idx > maxIdx ? 0 : idx < 0 ? maxIdx : idx;
    syncTrack();
  };

  const stopAutoplay = () => {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  };

  const startAutoplay = () => {
    if (prefersReducedMotion || slides.length <= getVisibleCount()) return;
    stopAutoplay();
    autoplayTimer = setInterval(() => {
      if (!document.hidden) goToSlide(currentIndex + 1);
    }, 5500);
  };

  const restartAutoplay = () => {
    stopAutoplay();
    startAutoplay();
  };

  const renderDots = () => {
    if (!dotsWrap) return;
    const totalStops = getMaxIndex() + 1;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalStops; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'testimonial-slider__dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial slide ' + (i + 1));
      dot.setAttribute('aria-pressed', String(i === currentIndex));
      dot.addEventListener('click', () => {
        goToSlide(i);
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
      restartAutoplay();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
      restartAutoplay();
    });
  }

  sliderEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(e.key === 'ArrowLeft' ? currentIndex - 1 : currentIndex + 1);
      restartAutoplay();
    }
  });

  sliderEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  sliderEl.addEventListener(
    'touchend',
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        restartAutoplay();
      }
    },
    { passive: true }
  );

  sliderEl.addEventListener('mouseenter', stopAutoplay);
  sliderEl.addEventListener('mouseleave', startAutoplay);
  sliderEl.addEventListener('focusin', stopAutoplay);
  sliderEl.addEventListener('focusout', (e) => {
    if (!sliderEl.contains(e.relatedTarget)) startAutoplay();
  });

  window.addEventListener(
    'resize',
    () => {
      renderDots();
      syncTrack();
    },
    { passive: true }
  );

  renderDots();
  syncTrack();
  startAutoplay();
}

export function initCarousels() {
  document.querySelectorAll('.testimonial-slider').forEach(initSlider);
}
