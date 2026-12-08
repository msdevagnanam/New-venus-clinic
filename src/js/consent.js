const CONSENT_KEY = 'nvc_cookie_consent';

function readStoredConsent() {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveConsent(analyticsAllowed) {
  const payload = {
    essential: true,
    analytics: Boolean(analyticsAllowed),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in restricted private browsing modes
  }
  window.dispatchEvent(new CustomEvent('venus:consent-updated', { detail: payload }));
  return payload;
}

function syncCurrentYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = year;
  });
}

export function initConsentAndBranding() {
  syncCurrentYear();

  window.VenusConsent = {
    getConsent: readStoredConsent,
    hasAnalyticsConsent: () => Boolean(readStoredConsent()?.analytics),
  };

  const banner = document.getElementById('cookieConsentBanner');
  if (!banner) return;

  const settingsPanel = document.getElementById('cookieSettingsPanel');
  const mainActions = document.getElementById('cookieMainActions');
  const analyticsToggle = document.getElementById('cookieAnalyticsToggle');
  const settingsBtn = document.getElementById('cookieSettingsToggleBtn');

  const showBanner = (openSettings = false) => {
    const saved = readStoredConsent();
    if (analyticsToggle) analyticsToggle.checked = Boolean(saved?.analytics);
    banner.hidden = false;
    banner.classList.add('is-visible');
    if (settingsPanel && mainActions && settingsBtn) {
      settingsPanel.hidden = !openSettings;
      mainActions.hidden = openSettings;
      settingsBtn.setAttribute('aria-expanded', String(openSettings));
    }
  };

  const hideBanner = () => {
    banner.classList.remove('is-visible');
    banner.hidden = true;
  };

  if (!readStoredConsent()) {
    showBanner(false);
  }

  document.getElementById('cookieAcceptBtn')?.addEventListener('click', () => {
    saveConsent(true);
    hideBanner();
  });

  document.getElementById('cookieRejectBtn')?.addEventListener('click', () => {
    saveConsent(false);
    hideBanner();
  });

  document.getElementById('cookieSaveBtn')?.addEventListener('click', () => {
    saveConsent(Boolean(analyticsToggle?.checked));
    hideBanner();
  });

  settingsBtn?.addEventListener('click', () => {
    showBanner(true);
  });

  document.querySelectorAll('[data-cookie-settings]').forEach((trigger) => {
    trigger.addEventListener('click', () => showBanner(true));
  });
}
