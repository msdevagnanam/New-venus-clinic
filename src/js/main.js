import { initSmoothScroll } from './smooth-scroll.js';
import { initNavigation } from './navigation.js';
import { initConsentAndBranding } from './consent.js';
import { initAnalytics } from './analytics.js';
import { initAnimations } from './animations.js';
import { initForms } from './forms.js';
import { initCarousels } from './carousel.js';
import { initFaqAccordions } from './accordion.js';
import { initArticles } from './article-reader.js';

function activateDeferredFonts() {
  const fontSheet = document.getElementById('googleFontsCss');
  if (fontSheet && fontSheet.media !== 'all') {
    fontSheet.media = 'all';
  }
}

function bootstrapClinicApp() {
  activateDeferredFonts();
  initSmoothScroll();
  initNavigation();
  initConsentAndBranding();
  initAnalytics();
  initArticles();
  initAnimations();
  initForms();
  initCarousels();
  initFaqAccordions();
}

bootstrapClinicApp();
