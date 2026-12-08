import { CLINIC_CONFIG } from '../data/site-config.js';

let isLoaded = false;

function hasConsent() {
  return Boolean(window.VenusConsent?.hasAnalyticsConsent?.());
}

function loadGtmScript(gtmId) {
  if (!gtmId || document.querySelector(`script[data-gtm="${gtmId}"]`)) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
  script.setAttribute('data-gtm', gtmId);
  document.head.appendChild(script);
}

function loadGa4Script(measurementId) {
  if (!measurementId || document.querySelector(`script[data-ga4="${measurementId}"]`)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { anonymize_ip: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
  script.setAttribute('data-ga4', measurementId);
  document.head.appendChild(script);
}

function ensureAnalyticsInitialized() {
  if (isLoaded || !hasConsent()) return;
  const { gtmId, ga4MeasurementId } = CLINIC_CONFIG.analytics || {};
  if (gtmId) loadGtmScript(gtmId);
  if (ga4MeasurementId) loadGa4Script(ga4MeasurementId);
  isLoaded = true;
}

export function trackEvent(eventName, params = {}) {
  if (!hasConsent()) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...params });
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

function bindOutboundConversionClicks() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) {
      trackEvent('phone_click', { phone_number: href.replace('tel:', '') });
    } else if (href.includes('wa.me')) {
      trackEvent('whatsapp_click', { destination: href.split('?')[0] });
    }
  });
}

export function initAnalytics() {
  ensureAnalyticsInitialized();
  window.addEventListener('venus:consent-updated', (e) => {
    if (e.detail?.analytics) {
      ensureAnalyticsInitialized();
    }
  });
  bindOutboundConversionClicks();
}
