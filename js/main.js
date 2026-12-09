(() => {
  // src/js/smooth-scroll.js
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouchOrIOS = /iP(ad|hone|od)/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 || window.matchMedia("(pointer: coarse)").matches;
  var header = document.getElementById("header");
  var backToTopBtn = document.getElementById("backToTop");
  var lenisInstance = null;
  var isHeaderScrolled = false;
  var isBackTopVisible = false;
  var cachedMaxScroll = 1;
  var lastProgress = -1;
  var progressBar = null;
  var scrollRafId = 0;
  function getHeaderHeight() {
    return header ? header.offsetHeight : 0;
  }
  function getLenis() {
    return lenisInstance;
  }
  function measureScrollMetrics() {
    const vh = window.innerHeight || 900;
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  }
  function updateHeaderState(y) {
    if (!header) return;
    if (!isHeaderScrolled && y > 48) {
      isHeaderScrolled = true;
      header.classList.add("scrolled");
    } else if (isHeaderScrolled && y < 16) {
      isHeaderScrolled = false;
      header.classList.remove("scrolled");
    }
  }
  function updateBackToTopState(y) {
    if (!backToTopBtn) return;
    const nextVisible = y > 320;
    if (nextVisible !== isBackTopVisible) {
      isBackTopVisible = nextVisible;
      backToTopBtn.classList.toggle("visible", nextVisible);
    }
  }
  function updateProgressBar(y) {
    if (!progressBar) return;
    const limit = lenisInstance && lenisInstance.limit > 0 ? lenisInstance.limit : cachedMaxScroll;
    const progress = Math.min(1, Math.max(0, y / Math.max(1, limit)));
    if (Math.abs(progress - lastProgress) >= 5e-4) {
      lastProgress = progress;
      progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }
  }
  function updateScrollEffects(scrollY) {
    const y = typeof scrollY === "number" ? scrollY : window.scrollY;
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
  function smoothScrollTo(target, offsetPx, durationSec) {
    if (lenisInstance && !prefersReducedMotion) {
      lenisInstance.scrollTo(target, {
        offset: offsetPx || 0,
        duration: typeof durationSec === "number" ? durationSec : 0.85
      });
      return;
    }
    const behavior = prefersReducedMotion ? "auto" : "smooth";
    if (typeof target === "number") {
      window.scrollTo({ top: Math.max(0, target), behavior });
    } else if (target && typeof target.getBoundingClientRect === "function") {
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + (offsetPx || 0));
      window.scrollTo({ top, behavior });
    }
  }
  function syncScrollLayout() {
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
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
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
  function initSmoothScroll() {
    progressBar = document.querySelector(".scroll-progress");
    if (!progressBar && !prefersReducedMotion) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.appendChild(progressBar);
    }
    measureScrollMetrics();
    window.addEventListener("resize", syncScrollLayout, { passive: true });
    window.addEventListener("load", syncScrollLayout);
    if (!prefersReducedMotion && !isTouchOrIOS && typeof window.Lenis === "function") {
      lenisInstance = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1
      });
      window.__lenis = lenisInstance;
      lenisInstance.on("scroll", (e) => updateScrollEffects(e.scroll));
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    } else {
      window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
    }
    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => smoothScrollTo(0, 0, 0.55));
    }
    document.querySelectorAll("details").forEach((det) => {
      det.addEventListener("toggle", () => setTimeout(syncScrollLayout, 60));
    });
    bindAnchorScrolling();
    updateScrollEffects(window.scrollY);
  }

  // src/data/site-config.js
  var CLINIC_CONFIG = {
    brandName: "New Venus Clinic",
    shortTagline: "Heart Care & Multispecialty",
    siteUrl: "https://newvenusclinic.com",
    ogImage: "https://newvenusclinic.com/assets/images/og-new-venus-clinic.jpg",
    ogImageAlt: "New Venus Clinic \u2014 Specialist Heart Care & Cardiology in Selaiyur, Chennai",
    logoPath: "assets/icons/logo.png",
    phones: [
      { display: "+91 77083 17826", href: "tel:+917708317826" },
      { display: "+91 70103 15857", href: "tel:+917010315857" }
    ],
    whatsapp: {
      display: "+91 81480 70207",
      href: "https://wa.me/918148070207"
    },
    email: {
      address: "newvenusclinic2021@gmail.com",
      href: "mailto:newvenusclinic2021@gmail.com"
    },
    opdHours: {
      summary: "10 AM \u2013 12:30 PM \u2022 6 PM \u2013 9 PM",
      detailed: "Morning: 10 AM \u2013 12:30 PM & Evening: 6 PM \u2013 9 PM"
    },
    address: "New Venus Clinic, Camp Road, Selaiyur, Chennai, Tamil Nadu 600073",
    copyrightYearFallback: "2026",
    analytics: {
      gtmId: "",
      ga4MeasurementId: ""
    },
    forms: {
      endpoint: "",
      rateLimitMs: 1e4,
      privacyEmail: "newvenusclinic2021@gmail.com"
    },
    doctorProfilePages: [
      "dr-c-r-madhu-prabhu-doss.html",
      "dr-shanmuga-ashok.html",
      "dr-madhavan.html",
      "dr-vadhana.html"
    ],
    doctors: {
      madhu: {
        name: "Dr. C.R. Madhu Prabhu Doss",
        slug: "dr-madhu",
        page: "dr-c-r-madhu-prabhu-doss.html"
      },
      ashok: {
        name: "Dr. Shanmuga Ashok",
        slug: "dr-ashok",
        page: "dr-shanmuga-ashok.html"
      },
      madhavan: {
        name: "Dr. Madhavan",
        slug: "dr-madhavan",
        page: "dr-madhavan.html"
      },
      vadhana: {
        name: "Dr. P. Vadhana",
        slug: "dr-vadhana",
        page: "dr-vadhana.html"
      }
    },
    social: {
      facebook: "https://www.facebook.com/",
      twitter: "https://twitter.com/",
      youtube: "https://www.youtube.com/@newvenusclinic",
      instagram: "https://www.instagram.com/newvenusclinic?igsh=Ynp2NWV5Y2RqdzVt"
    }
  };

  // src/js/navigation.js
  var lockedScrollY = 0;
  function setBodyScrollLock(locked) {
    const isLocked = document.body.classList.contains("is-scroll-locked");
    if (locked && !isLocked) {
      lockedScrollY = window.scrollY || window.pageYOffset || 0;
      document.documentElement.classList.add("nav-open");
      document.body.classList.add("is-scroll-locked");
      document.body.style.top = "-" + lockedScrollY + "px";
    } else if (!locked && isLocked) {
      document.documentElement.classList.remove("nav-open");
      document.body.classList.remove("is-scroll-locked");
      document.body.style.top = "";
      window.scrollTo({ top: lockedScrollY, behavior: "auto" });
    }
  }
  function createDrawerHeader(closeCallback) {
    const drawerHeader = document.createElement("div");
    drawerHeader.className = "mobile-nav__header";
    drawerHeader.innerHTML = '<a href="index.html" class="mobile-nav__brand" aria-label="' + CLINIC_CONFIG.brandName + ' Home"><picture><source type="image/webp" srcset="assets/icons/logo.webp"><img src="' + CLINIC_CONFIG.logoPath + '" alt="' + CLINIC_CONFIG.brandName + '" width="140" height="37" decoding="async"></picture></a><button type="button" class="mobile-nav__close" aria-label="Close navigation menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
    drawerHeader.querySelector(".mobile-nav__close").addEventListener("click", closeCallback);
    return drawerHeader;
  }
  function createDrawerQuickInfo() {
    const quickInfo = document.createElement("div");
    quickInfo.className = "mobile-nav__quick-info";
    const primaryPhone = CLINIC_CONFIG.phones[0];
    quickInfo.innerHTML = '<div class="mobile-nav__info-row"><span>OPD Hours</span><strong>' + CLINIC_CONFIG.opdHours.summary + '</strong></div><div class="mobile-nav__info-links"><a href="' + primaryPhone.href + '">Call ' + primaryPhone.display + '</a><a href="' + CLINIC_CONFIG.whatsapp.href + '" target="_blank" rel="noopener noreferrer">WhatsApp Desk</a></div>';
    return quickInfo;
  }
  function setupMobileDrawer() {
    const menuToggle = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    if (!menuToggle || !mobileNav) return;
    mobileNav.setAttribute("data-lenis-prevent", "");
    mobileNav.inert = true;
    const mobileAccordion = mobileNav.querySelector(".mobile-nav__accordion");
    const mobileSubToggle = mobileNav.querySelector(".mobile-nav__sub-toggle");
    const mobileSubPanel = mobileNav.querySelector(".mobile-nav__sub");
    const setSubmenuOpen = (open) => {
      if (!mobileAccordion || !mobileSubToggle || !mobileSubPanel) return;
      mobileAccordion.classList.toggle("open", open);
      mobileSubToggle.setAttribute("aria-expanded", String(open));
      mobileSubPanel.inert = !open;
    };
    if (mobileAccordion && mobileSubToggle && mobileSubPanel) {
      setSubmenuOpen(false);
      mobileSubToggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        setSubmenuOpen(!mobileAccordion.classList.contains("open"));
      });
    }
    const backdrop = document.createElement("div");
    backdrop.className = "mobile-nav-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    mobileNav.parentNode.insertBefore(backdrop, mobileNav);
    const closeMobileNav = () => {
      const lenis = getLenis();
      mobileNav.classList.remove("open");
      mobileNav.inert = true;
      backdrop.classList.remove("open");
      setSubmenuOpen(false);
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      setBodyScrollLock(false);
      if (lenis) lenis.start();
    };
    backdrop.addEventListener("click", closeMobileNav);
    if (!mobileNav.querySelector(".mobile-nav__header")) {
      const closeAndFocus = () => {
        closeMobileNav();
        menuToggle.focus();
      };
      mobileNav.insertBefore(createDrawerHeader(closeAndFocus), mobileNav.firstChild);
    }
    const drawerCta = mobileNav.querySelector(".mobile-nav__cta");
    if (drawerCta && !mobileNav.querySelector(".mobile-nav__quick-info")) {
      mobileNav.insertBefore(createDrawerQuickInfo(), drawerCta);
    }
    menuToggle.addEventListener("click", () => {
      const lenis = getLenis();
      const isOpen = mobileNav.classList.toggle("open");
      backdrop.classList.toggle("open", isOpen);
      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      mobileNav.inert = !isOpen;
      setBodyScrollLock(isOpen);
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    });
    mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileNav));
    document.addEventListener("click", (e) => {
      if (mobileNav.classList.contains("open") && !mobileNav.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMobileNav();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileNav.classList.contains("open")) {
        closeMobileNav();
        menuToggle.focus();
      }
    });
  }
  function setupDesktopDropdown() {
    const dropdown = document.querySelector(".nav-dropdown");
    const caret = document.querySelector(".nav-dropdown__caret");
    if (!dropdown || !caret) return;
    const setOpen = (open) => {
      dropdown.classList.toggle("open", open);
      caret.setAttribute("aria-expanded", String(open));
    };
    caret.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!dropdown.classList.contains("open"));
    });
    dropdown.addEventListener("focusout", (e) => {
      if (!dropdown.contains(e.relatedTarget)) setOpen(false);
    });
    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dropdown.classList.contains("open")) {
        setOpen(false);
        caret.focus();
      }
    });
  }
  function highlightActiveNavLinks() {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const doctorPages = new Set(CLINIC_CONFIG.doctorProfilePages);
    const effectivePage = doctorPages.has(currentPage) ? "doctors.html" : currentPage === "article.html" ? "articles.html" : currentPage;
    document.querySelectorAll(".header__nav-link, .mobile-nav__link").forEach((link) => {
      const href = (link.getAttribute("href") || "").split("#")[0] || "index.html";
      if (href === effectivePage) {
        link.classList.add("active");
        if (link.classList.contains("mobile-nav__link")) {
          link.setAttribute("aria-current", "page");
        }
      } else if (!link.getAttribute("href")?.startsWith("#")) {
        link.classList.remove("active");
      }
    });
  }
  function initNavigation() {
    setupMobileDrawer();
    setupDesktopDropdown();
    highlightActiveNavLinks();
  }

  // src/js/consent.js
  var CONSENT_KEY = "nvc_cookie_consent";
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
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    } catch {
    }
    window.dispatchEvent(new CustomEvent("venus:consent-updated", { detail: payload }));
    return payload;
  }
  function syncCurrentYear() {
    const year = String((/* @__PURE__ */ new Date()).getFullYear());
    document.querySelectorAll("[data-current-year]").forEach((el) => {
      el.textContent = year;
    });
  }
  function initConsentAndBranding() {
    syncCurrentYear();
    window.VenusConsent = {
      getConsent: readStoredConsent,
      hasAnalyticsConsent: () => Boolean(readStoredConsent()?.analytics)
    };
    const banner = document.getElementById("cookieConsentBanner");
    if (!banner) return;
    const settingsPanel = document.getElementById("cookieSettingsPanel");
    const mainActions = document.getElementById("cookieMainActions");
    const analyticsToggle = document.getElementById("cookieAnalyticsToggle");
    const settingsBtn = document.getElementById("cookieSettingsToggleBtn");
    const showBanner = (openSettings = false) => {
      const saved = readStoredConsent();
      if (analyticsToggle) analyticsToggle.checked = Boolean(saved?.analytics);
      banner.hidden = false;
      banner.classList.add("is-visible");
      if (settingsPanel && mainActions && settingsBtn) {
        settingsPanel.hidden = !openSettings;
        mainActions.hidden = openSettings;
        settingsBtn.setAttribute("aria-expanded", String(openSettings));
      }
    };
    const hideBanner = () => {
      banner.classList.remove("is-visible");
      banner.hidden = true;
    };
    if (!readStoredConsent()) {
      showBanner(false);
    }
    document.getElementById("cookieAcceptBtn")?.addEventListener("click", () => {
      saveConsent(true);
      hideBanner();
    });
    document.getElementById("cookieRejectBtn")?.addEventListener("click", () => {
      saveConsent(false);
      hideBanner();
    });
    document.getElementById("cookieSaveBtn")?.addEventListener("click", () => {
      saveConsent(Boolean(analyticsToggle?.checked));
      hideBanner();
    });
    settingsBtn?.addEventListener("click", () => {
      showBanner(true);
    });
    document.querySelectorAll("[data-cookie-settings]").forEach((trigger) => {
      trigger.addEventListener("click", () => showBanner(true));
    });
  }

  // src/js/analytics.js
  var isLoaded = false;
  function hasConsent() {
    return Boolean(window.VenusConsent?.hasAnalyticsConsent?.());
  }
  function loadGtmScript(gtmId) {
    if (!gtmId || document.querySelector(`script[data-gtm="${gtmId}"]`)) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId);
    script.setAttribute("data-gtm", gtmId);
    document.head.appendChild(script);
  }
  function loadGa4Script(measurementId) {
    if (!measurementId || document.querySelector(`script[data-ga4="${measurementId}"]`)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", /* @__PURE__ */ new Date());
    window.gtag("config", measurementId, { anonymize_ip: true });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
    script.setAttribute("data-ga4", measurementId);
    document.head.appendChild(script);
  }
  function ensureAnalyticsInitialized() {
    if (isLoaded || !hasConsent()) return;
    const { gtmId, ga4MeasurementId } = CLINIC_CONFIG.analytics || {};
    if (gtmId) loadGtmScript(gtmId);
    if (ga4MeasurementId) loadGa4Script(ga4MeasurementId);
    isLoaded = true;
  }
  function trackEvent(eventName, params = {}) {
    if (!hasConsent()) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...params });
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
  }
  function bindOutboundConversionClicks() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.startsWith("tel:")) {
        trackEvent("phone_click", { phone_number: href.replace("tel:", "") });
      } else if (href.includes("wa.me")) {
        trackEvent("whatsapp_click", { destination: href.split("?")[0] });
      }
    });
  }
  function initAnalytics() {
    ensureAnalyticsInitialized();
    window.addEventListener("venus:consent-updated", (e) => {
      if (e.detail?.analytics) {
        ensureAnalyticsInitialized();
      }
    });
    bindOutboundConversionClicks();
  }

  // src/js/animations.js
  var SINGLE_REVEAL_SELECTOR = ".reveal, .reveal-left, .reveal-right, .reveal-scale";
  var revealObserver = null;
  function collectRevealTargets() {
    const singles = Array.from(document.querySelectorAll(SINGLE_REVEAL_SELECTOR));
    const staggerItems = Array.from(document.querySelectorAll(".stagger > *"));
    return { singles, staggerItems };
  }
  function revealAllImmediately() {
    const { singles, staggerItems } = collectRevealTargets();
    singles.forEach((el) => el.classList.add("visible"));
    document.querySelectorAll(".stagger").forEach((grid) => grid.classList.add("visible"));
    staggerItems.forEach((el) => el.classList.add("visible"));
  }
  function markVisible(el, delayMs) {
    if (delayMs > 0) {
      el.style.transitionDelay = delayMs + "ms";
      const clearDelay = () => {
        el.style.transitionDelay = "";
      };
      const onTransformEnd = (event) => {
        if (event.target === el && event.propertyName === "transform") {
          el.removeEventListener("transitionend", onTransformEnd);
          clearDelay();
        }
      };
      el.addEventListener("transitionend", onTransformEnd);
      setTimeout(() => {
        el.removeEventListener("transitionend", onTransformEnd);
        clearDelay();
      }, delayMs + 950);
    }
    el.classList.add("visible");
    if (revealObserver) {
      revealObserver.unobserve(el);
    }
  }
  function refreshScrollReveals() {
    const { singles, staggerItems } = collectRevealTargets();
    const candidates = [...singles, ...staggerItems];
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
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
            const isStaggerChild = el.parentElement && el.parentElement.classList.contains("stagger");
            const delayMs = isStaggerChild ? Math.min(staggerWaveIdx++, 4) * 115 : 0;
            markVisible(el, delayMs);
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -50px 0px" }
      );
    }
    const vh = window.innerHeight || 900;
    candidates.forEach((el) => {
      if (el.classList.contains("visible")) return;
      if (getComputedStyle(el).display === "none") return;
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 && rect.top < vh - 30 && rect.bottom > 0) {
        const isStaggerChild = el.parentElement && el.parentElement.classList.contains("stagger");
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
    if (!match || prefersReducedMotion || !("IntersectionObserver" in window)) return;
    const target = parseInt(match[1], 10);
    const suffix = match[2] || "";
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
  function initAnimations() {
    initScrollReveals();
    document.querySelectorAll(".hero__stat-value, .stat-band__value").forEach(animateCounterValue);
  }

  // src/js/form-validators.js
  function isValidIndianPhone(raw) {
    const stripped = raw.replace(/[\s\-().]/g, "");
    if (!stripped) return false;
    let national = stripped;
    if (national.startsWith("+91")) national = national.slice(3);
    else if (national.startsWith("91") && national.length === 12) national = national.slice(2);
    else if (national.startsWith("0") && national.length === 11) national = national.slice(1);
    return /^[6-9]\d{9}$/.test(national);
  }
  function getFieldErrorContainer(field) {
    const host = field.closest(".form-consent, .form-group, .newsletter-band__form");
    if (!host) return null;
    const errId = (field.id || field.name || "field") + "-error";
    let errEl = host.querySelector("#" + CSS.escape(errId));
    if (!errEl) {
      errEl = document.createElement("span");
      errEl.id = errId;
      errEl.className = "form-field-error";
      errEl.setAttribute("role", "alert");
      host.appendChild(errEl);
    }
    return errEl;
  }
  function setFieldError(field, message) {
    field.classList.add("error");
    field.setAttribute("aria-invalid", "true");
    const errEl = getFieldErrorContainer(field);
    if (errEl) {
      errEl.textContent = message;
      field.setAttribute("aria-describedby", errEl.id);
    }
  }
  function clearFieldError(field) {
    field.classList.remove("error");
    field.removeAttribute("aria-invalid");
    const descId = field.getAttribute("aria-describedby");
    if (descId) {
      const errEl = document.getElementById(descId);
      if (errEl && errEl.classList.contains("form-field-error")) {
        errEl.remove();
      }
      field.removeAttribute("aria-describedby");
    }
  }
  function validateField(field) {
    if (field.type === "checkbox") {
      return field.checked ? "" : "Please tick this consent checkbox to continue.";
    }
    const value = field.value.trim();
    if (!value) {
      return "This field is required.";
    }
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Please enter a valid email address (e.g. name@example.com).";
    }
    if (field.type === "tel" && !isValidIndianPhone(value)) {
      return "Enter a valid 10-digit Indian mobile number (with or without +91).";
    }
    return "";
  }
  function isHoneypotTriggered(form) {
    const hp = form.querySelector('input[name="clinic_website_check"]');
    return Boolean(hp && hp.value.trim() !== "");
  }
  function validateForm(form) {
    let isValid = true;
    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const errMsg = validateField(field);
      if (errMsg) {
        isValid = false;
        setFieldError(field, errMsg);
        if (!firstInvalid) firstInvalid = field;
      } else {
        clearFieldError(field);
      }
    });
    if (!isValid && firstInvalid) firstInvalid.focus();
    return isValid;
  }

  // src/js/forms.js
  var submissionTimestamps = /* @__PURE__ */ new WeakMap();
  function isRateLimited(form) {
    const lastAt = submissionTimestamps.get(form) || 0;
    return Date.now() - lastAt < (CLINIC_CONFIG.forms.rateLimitMs || 1e4);
  }
  function setupBookingQueryPrefills() {
    const params = new URLSearchParams(window.location.search);
    const doctorSelect = document.getElementById("appointmentDoctor");
    const visitReason = document.getElementById("appointmentReason");
    const contactSubject = document.getElementById("contactSubject");
    const todayIso = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    ["appointmentDate", "homeAppointmentDate"].forEach((dateId) => {
      const el = document.getElementById(dateId);
      if (el) el.setAttribute("min", todayIso);
    });
    if (doctorSelect && params.has("doctor")) {
      const docParam = params.get("doctor");
      Array.from(doctorSelect.options).forEach((opt) => {
        if (opt.value === docParam) doctorSelect.value = docParam;
      });
    }
    if (visitReason && params.has("package")) {
      const pkgParam = params.get("package");
      const pkgLabel = pkgParam === "advanced" ? "Master Health Check-Up: Advanced Package (Active Care)" : pkgParam === "basic" ? "Master Health Check-Up: Basic Package (Smart Check)" : pkgParam;
      visitReason.value = "Interested in " + pkgLabel + ".";
    }
    if (visitReason && params.has("service") && !visitReason.value) {
      visitReason.value = "Inquiry / booking for: " + params.get("service");
    }
    if (contactSubject && params.get("subject") === "privacy") {
      contactSubject.value = "Privacy / DPDP Request";
    }
  }
  function applyDispatchLinks(waBtn, mailBtn, subject, messageText) {
    if (waBtn) {
      waBtn.href = CLINIC_CONFIG.whatsapp.href + "?text=" + encodeURIComponent(messageText);
    }
    if (mailBtn) {
      mailBtn.href = CLINIC_CONFIG.email.href + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(messageText);
    }
  }
  function revealFeedbackPanel(feedback) {
    const lenis = getLenis();
    feedback.classList.add("is-visible");
    measureScrollMetrics();
    if (lenis) {
      if (lenis.isScrolling && lenis.dimensions) lenis.dimensions.resize();
      else lenis.resize();
    }
    const offset = -(getHeaderHeight() ? getHeaderHeight() + 28 : 110);
    smoothScrollTo(feedback, offset, 0.6);
  }
  async function transmitIfConfigured(form, payload, submitBtn) {
    const endpoint = form.getAttribute("action") || CLINIC_CONFIG.forms.endpoint;
    if (!endpoint) return { sentRemotely: false };
    submitBtn?.classList.add("is-submitting");
    if (submitBtn) submitBtn.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("HTTP_" + response.status);
      return { sentRemotely: true };
    } finally {
      submitBtn?.classList.remove("is-submitting");
      if (submitBtn) submitBtn.disabled = false;
    }
  }
  function bindAppointmentForm(config) {
    const form = document.getElementById(config.formId);
    const feedback = document.getElementById(config.feedbackId);
    if (!form || !feedback) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isHoneypotTriggered(form) || !validateForm(form) || isRateLimited(form)) return;
      const submitBtn = form.querySelector('button[type="submit"]');
      const getVal = (id) => id ? (document.getElementById(id)?.value || "").trim() : "";
      const getSelected = (id) => {
        const el = document.getElementById(id);
        return el ? el.options[el.selectedIndex]?.text || "" : "";
      };
      const name = getVal(config.nameId);
      const phone = getVal(config.phoneId);
      const email = getVal(config.emailId);
      const age = getVal(config.ageId);
      const doctorText = getSelected(config.doctorId);
      const date = getVal(config.dateId);
      const slotText = getSelected(config.slotId);
      const reason = getVal(config.reasonId);
      const summaryLines = [
        "Hello " + CLINIC_CONFIG.brandName + ", I would like to request an at-clinic appointment:",
        "Name: " + name,
        "WhatsApp / Phone: " + phone,
        age ? "Age: " + age + " years" : "",
        email ? "Email: " + email : "",
        doctorText ? "Doctor: " + doctorText : "",
        date ? "Preferred Date: " + date : "",
        slotText ? "Preferred Slot: " + slotText : "",
        reason ? "Reason / Notes: " + reason : ""
      ].filter(Boolean);
      try {
        await transmitIfConfigured(
          form,
          { type: "appointment", name, phone, email, age, doctorText, date, slotText, reason },
          submitBtn
        );
        submissionTimestamps.set(form, Date.now());
      } catch {
      }
      applyDispatchLinks(
        document.getElementById(config.waBtnId),
        document.getElementById(config.mailBtnId),
        "Appointment Request \u2014 " + name,
        summaryLines.join("\n")
      );
      const summaryEl = document.getElementById(config.summaryId);
      if (summaryEl) {
        summaryEl.textContent = name + (age ? " (Age " + age + ")" : "") + (doctorText ? " \u2022 " + doctorText : "") + (date ? " \u2022 " + date : "") + (slotText ? " (" + slotText + ")" : "");
      }
      trackEvent("appointment_request", {
        form_id: config.formId,
        doctor: doctorText || "unspecified"
      });
      revealFeedbackPanel(feedback);
    });
  }
  function setupContactForm() {
    const contactForm = document.getElementById("contactForm");
    const contactFeedback = document.getElementById("contactFeedback");
    if (!contactForm || !contactFeedback) return;
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isHoneypotTriggered(contactForm) || !validateForm(contactForm) || isRateLimited(contactForm)) {
        return;
      }
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const name = (document.getElementById("contactName")?.value || "").trim();
      const phone = (document.getElementById("contactPhone")?.value || "").trim();
      const email = (document.getElementById("contactEmail")?.value || "").trim();
      const subjectEl = document.getElementById("contactSubject");
      const subjectText = subjectEl ? subjectEl.options[subjectEl.selectedIndex]?.text || "General Inquiry" : "General Inquiry";
      const message = (document.getElementById("contactMessage")?.value || "").trim();
      try {
        await transmitIfConfigured(
          contactForm,
          { type: "contact", name, phone, email, subjectText, message },
          submitBtn
        );
        submissionTimestamps.set(contactForm, Date.now());
      } catch {
      }
      const lines = [
        "Hello " + CLINIC_CONFIG.brandName + " (" + subjectText + "):",
        "Name: " + name,
        "Phone: " + phone,
        email ? "Email: " + email : "",
        "Message: " + message
      ].filter(Boolean);
      applyDispatchLinks(
        document.getElementById("contactWaBtn"),
        document.getElementById("contactMailBtn"),
        subjectText + " \u2014 " + name,
        lines.join("\n")
      );
      trackEvent("contact_inquiry", { subject: subjectText });
      revealFeedbackPanel(contactFeedback);
    });
  }
  function setupNewsletterForm() {
    const form = document.getElementById("newsletterForm");
    const status = document.getElementById("newsletterStatus");
    if (!form || !status) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isHoneypotTriggered(form)) return;
      if (!validateForm(form)) {
        status.textContent = "Please provide a valid email address and accept the consent checkbox.";
        return;
      }
      if (isRateLimited(form)) return;
      const submitBtn = form.querySelector('button[type="submit"]');
      const emailVal = (document.getElementById("newsletterEmail")?.value || "").trim();
      try {
        await transmitIfConfigured(form, { type: "newsletter", email: emailVal }, submitBtn);
        submissionTimestamps.set(form, Date.now());
      } catch {
      }
      const mailHref = CLINIC_CONFIG.email.href + "?subject=" + encodeURIComponent("Newsletter Subscription \u2014 " + CLINIC_CONFIG.brandName) + "&body=" + encodeURIComponent(
        "Please add my email to the " + CLINIC_CONFIG.brandName + " monthly heart health newsletter: " + emailVal
      );
      status.textContent = "Thank you \u2014 " + emailVal + " is queued for our monthly updates. ";
      const confirmLink = document.createElement("a");
      confirmLink.href = mailHref;
      confirmLink.className = "u-newsletter-link";
      confirmLink.textContent = "Confirm via email desk";
      status.appendChild(confirmLink);
      trackEvent("newsletter_signup");
      form.reset();
    });
  }
  function initForms() {
    setupBookingQueryPrefills();
    document.querySelectorAll(".form-input, .form-textarea, .form-select").forEach((input) => {
      input.addEventListener("input", () => {
        if (input.classList.contains("error") && !validateField(input)) {
          clearFieldError(input);
        }
      });
    });
    document.querySelectorAll('.form-consent input[type="checkbox"]').forEach((box) => {
      box.addEventListener("change", () => {
        if (box.checked) clearFieldError(box);
      });
    });
    bindAppointmentForm({
      formId: "appointmentForm",
      feedbackId: "appointmentFeedback",
      summaryId: "appointmentSummary",
      waBtnId: "appointmentWaBtn",
      mailBtnId: "appointmentMailBtn",
      nameId: "patientName",
      phoneId: "patientPhone",
      emailId: "patientEmail",
      doctorId: "appointmentDoctor",
      dateId: "appointmentDate",
      slotId: "appointmentSlot",
      reasonId: "appointmentReason"
    });
    bindAppointmentForm({
      formId: "homeAppointmentForm",
      feedbackId: "homeAppointmentFeedback",
      summaryId: "homeAppointmentSummary",
      waBtnId: "homeAppointmentWaBtn",
      mailBtnId: "homeAppointmentMailBtn",
      nameId: "homePatientName",
      phoneId: "homePatientWhatsapp",
      ageId: "homePatientAge",
      doctorId: "homeAppointmentDoctor",
      dateId: "homeAppointmentDate",
      slotId: "homeAppointmentSlot"
    });
    setupContactForm();
    setupNewsletterForm();
  }

  // src/js/carousel.js
  function initSlider(sliderEl) {
    const sectionEl = sliderEl.closest(".testimonials") || sliderEl.parentElement;
    const trackEl = sliderEl.querySelector(".testimonial-slider__track");
    const dotsWrap = sliderEl.querySelector(".testimonial-slider__dots");
    const prevBtn = sectionEl?.querySelector("#testimonialPrev, [data-slider-prev]");
    const nextBtn = sectionEl?.querySelector("#testimonialNext, [data-slider-next]");
    if (!trackEl) return;
    const slides = Array.from(trackEl.querySelectorAll(".testimonial-slider__slide"));
    let currentIndex = 0;
    let autoplayTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;
    const getVisibleCount = () => window.innerWidth <= 720 ? 1 : 2;
    const getMaxIndex = () => Math.max(0, slides.length - getVisibleCount());
    const syncTrack = () => {
      const maxIdx = getMaxIndex();
      currentIndex = Math.max(0, Math.min(currentIndex, maxIdx));
      const baseOffset = slides[0] ? slides[0].offsetLeft : 0;
      const targetSlide = slides[currentIndex];
      const offset = targetSlide ? targetSlide.offsetLeft - baseOffset : 0;
      trackEl.style.transform = "translate3d(-" + offset + "px, 0, 0)";
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll(".testimonial-slider__dot").forEach((dot, idx) => {
        const active = idx === currentIndex;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-pressed", String(active));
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
      dotsWrap.innerHTML = "";
      for (let i = 0; i < totalStops; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "testimonial-slider__dot" + (i === currentIndex ? " active" : "");
        dot.setAttribute("aria-label", "Go to testimonial slide " + (i + 1));
        dot.setAttribute("aria-pressed", String(i === currentIndex));
        dot.addEventListener("click", () => {
          goToSlide(i);
          restartAutoplay();
        });
        dotsWrap.appendChild(dot);
      }
    };
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
        restartAutoplay();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
        restartAutoplay();
      });
    }
    sliderEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide(e.key === "ArrowLeft" ? currentIndex - 1 : currentIndex + 1);
        restartAutoplay();
      }
    });
    sliderEl.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    sliderEl.addEventListener(
      "touchend",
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
    sliderEl.addEventListener("mouseenter", stopAutoplay);
    sliderEl.addEventListener("mouseleave", startAutoplay);
    sliderEl.addEventListener("focusin", stopAutoplay);
    sliderEl.addEventListener("focusout", (e) => {
      if (!sliderEl.contains(e.relatedTarget)) startAutoplay();
    });
    window.addEventListener(
      "resize",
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
  function initCarousels() {
    document.querySelectorAll(".testimonial-slider").forEach(initSlider);
  }

  // src/js/accordion.js
  function wrapFaqContent(details, summary) {
    const bodyEl = document.createElement("div");
    bodyEl.className = "faq-item__body";
    const contentEl = document.createElement("div");
    contentEl.className = "faq-item__content";
    Array.from(details.childNodes).filter((node) => node !== summary).forEach((node) => contentEl.appendChild(node));
    bodyEl.appendChild(contentEl);
    details.appendChild(bodyEl);
    const iconEl = document.createElement("span");
    iconEl.className = "faq-item__icon";
    iconEl.setAttribute("aria-hidden", "true");
    summary.appendChild(iconEl);
    details.classList.add("faq-animated");
    return bodyEl;
  }
  function initFaqItem(details) {
    const summary = details.querySelector(":scope > summary");
    if (!summary) return;
    const bodyEl = wrapFaqContent(details, summary);
    let animToken = 0;
    let fallbackTimer = null;
    if (details.open) {
      details.classList.add("is-open");
      bodyEl.style.height = "";
    } else {
      bodyEl.style.height = "0px";
    }
    const finishAnimation = (token, isOpenState) => {
      if (token !== animToken) return;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      details.classList.remove("is-closing");
      if (isOpenState) {
        bodyEl.style.height = "";
      } else {
        details.open = false;
        bodyEl.style.height = "0px";
      }
      syncScrollLayout();
    };
    bodyEl.addEventListener("transitionend", (e) => {
      if (e.target !== bodyEl || e.propertyName !== "height") return;
      finishAnimation(animToken, details.classList.contains("is-open"));
    });
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      animToken += 1;
      const myToken = animToken;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      const willOpen = !details.classList.contains("is-open");
      if (prefersReducedMotion) {
        details.classList.toggle("is-open", willOpen);
        details.classList.remove("is-closing");
        details.open = willOpen;
        bodyEl.style.height = willOpen ? "" : "0px";
        syncScrollLayout();
        return;
      }
      if (willOpen) {
        const startH = details.open ? bodyEl.getBoundingClientRect().height : 0;
        details.classList.remove("is-closing");
        details.open = true;
        bodyEl.style.height = "auto";
        const targetH = bodyEl.scrollHeight;
        bodyEl.style.height = startH + "px";
        void bodyEl.offsetHeight;
        details.classList.add("is-open");
        bodyEl.style.height = targetH + "px";
        fallbackTimer = setTimeout(() => finishAnimation(myToken, true), 430);
      } else {
        const startH = bodyEl.getBoundingClientRect().height;
        details.classList.add("is-closing");
        details.classList.remove("is-open");
        bodyEl.style.height = startH + "px";
        void bodyEl.offsetHeight;
        bodyEl.style.height = "0px";
        fallbackTimer = setTimeout(() => finishAnimation(myToken, false), 430);
      }
    });
  }
  function initFaqAccordions() {
    document.querySelectorAll("details.faq-item").forEach(initFaqItem);
  }

  // src/js/article-reader.js
  function initArticleFilter() {
    const buttons = document.querySelectorAll("[data-article-filter]");
    const grid = document.getElementById("articlesCatalogGrid");
    const countLabel = document.getElementById("articlesCountLabel");
    if (!buttons.length || !grid) return;
    const cards = Array.from(grid.querySelectorAll(".article-card"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-article-filter") || "all";
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        let visibleCount = 0;
        cards.forEach((card) => {
          const cats = (card.getAttribute("data-category") || "").split(/\s+/);
          const show = filter === "all" || cats.includes(filter);
          card.classList.toggle("is-hidden-filter", !show);
          if (show) visibleCount += 1;
        });
        if (countLabel) {
          countLabel.textContent = "Showing " + visibleCount + (visibleCount === 1 ? " article" : " articles");
        }
        refreshScrollReveals();
        syncScrollLayout();
      });
    });
  }
  function setLangAttr(el, lang) {
    if (!el) return;
    if (lang && lang !== "en") el.setAttribute("lang", lang);
    else el.removeAttribute("lang");
  }
  function updateMetaContent(selector, value) {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute("content", value);
  }
  function renderArticleHeaderMeta(art) {
    const fullTitle = art.title + " | " + CLINIC_CONFIG.brandName;
    document.title = fullTitle;
    updateMetaContent('meta[name="description"]', art.excerpt);
    updateMetaContent('meta[property="og:title"]', fullTitle);
    updateMetaContent('meta[property="og:description"]', art.excerpt);
    updateMetaContent('meta[name="twitter:title"]', fullTitle);
    updateMetaContent('meta[name="twitter:description"]', art.excerpt);
    const canonicalUrl = CLINIC_CONFIG.siteUrl + "/article.html?slug=" + encodeURIComponent(art.slug);
    updateMetaContent('meta[property="og:url"]', canonicalUrl);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute("href", canonicalUrl);
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("articleBreadcrumbTag", art.tag);
    setText("articleBannerTitle", art.title);
    setLangAttr(document.getElementById("articleBannerTitle"), art.lang);
    setText("articleBannerSub", art.excerpt);
    setText("articleReaderTag", art.badge || art.tag);
    setText("articleReaderDate", art.date);
    setText("articleReaderReadTime", art.readTime);
    const sourceEl = document.getElementById("articleReaderSource");
    if (sourceEl) sourceEl.innerHTML = art.source;
  }
  function renderArticleHero(art) {
    const heroWrapEl = document.getElementById("articleHeroWrap");
    if (!heroWrapEl) return;
    heroWrapEl.innerHTML = "";
    if (art.image) {
      const pic = document.createElement("picture");
      const src = document.createElement("source");
      src.type = "image/webp";
      src.srcset = art.image.replace(/\.(jpe?g|png)$/i, ".webp");
      const img = document.createElement("img");
      img.src = art.image;
      img.alt = art.imageAlt || art.title;
      img.decoding = "async";
      pic.appendChild(src);
      pic.appendChild(img);
      heroWrapEl.appendChild(pic);
      if (art.imageCaption) {
        const cap = document.createElement("figcaption");
        cap.className = "article-reader__hero-caption";
        cap.innerHTML = art.imageCaption;
        heroWrapEl.appendChild(cap);
      }
      return;
    }
    const cover = document.createElement("div");
    const themeClass = art.coverTheme === "navy" ? " article-card__cover--navy" : art.coverTheme === "teal" ? " article-card__cover--teal" : "";
    cover.className = "article-card__cover u-article-cover-hero" + themeClass;
    const kicker = document.createElement("span");
    kicker.className = "article-card__cover-kicker";
    kicker.textContent = art.coverKicker || art.tag;
    const topic = document.createElement("span");
    topic.className = "article-card__cover-topic u-article-cover-topic";
    topic.textContent = art.coverTopic || art.title;
    cover.appendChild(kicker);
    cover.appendChild(topic);
    heroWrapEl.appendChild(cover);
  }
  function renderArticleBodyAndTakeaways(art, readerBodyEl) {
    readerBodyEl.innerHTML = "";
    setLangAttr(readerBodyEl, art.lang);
    (art.paragraphs || []).forEach((paraText) => {
      const p = document.createElement("p");
      p.textContent = paraText;
      readerBodyEl.appendChild(p);
    });
    const takeawaysListEl = document.getElementById("articleTakeawaysList");
    if (!takeawaysListEl) return;
    takeawaysListEl.innerHTML = "";
    setLangAttr(takeawaysListEl, art.lang);
    (art.takeaways || []).forEach((point) => {
      const li = document.createElement("li");
      li.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
      const span = document.createElement("span");
      span.textContent = point;
      li.appendChild(span);
      takeawaysListEl.appendChild(li);
    });
  }
  function renderAdjacentAndSidebar(articles, currentIdx, currentArt) {
    const adjacentWrap = document.getElementById("articleAdjacentLinks");
    if (adjacentWrap) {
      adjacentWrap.innerHTML = "";
      if (currentIdx > 0) {
        const prevLink = document.createElement("a");
        prevLink.href = "article.html?slug=" + encodeURIComponent(articles[currentIdx - 1].slug);
        prevLink.className = "btn btn--outline btn--sm";
        prevLink.textContent = "\u2190 Previous Article";
        adjacentWrap.appendChild(prevLink);
      }
      if (currentIdx < articles.length - 1) {
        const nextLink = document.createElement("a");
        nextLink.href = "article.html?slug=" + encodeURIComponent(articles[currentIdx + 1].slug);
        nextLink.className = "btn btn--primary btn--sm";
        nextLink.textContent = "Next Article \u2192";
        adjacentWrap.appendChild(nextLink);
      }
    }
    const sidebarListEl = document.getElementById("articleSidebarList");
    if (!sidebarListEl) return;
    sidebarListEl.innerHTML = "";
    articles.slice(0, 8).forEach((item) => {
      const link = document.createElement("a");
      link.href = "article.html?slug=" + encodeURIComponent(item.slug);
      link.className = "article-sidebar-post" + (item.slug === currentArt.slug ? " is-current" : "");
      const dt = document.createElement("span");
      dt.className = "article-sidebar-post__date";
      dt.textContent = item.date + " \u2022 " + item.tag;
      const tt = document.createElement("span");
      tt.className = "article-sidebar-post__title";
      setLangAttr(tt, item.lang);
      tt.textContent = item.title;
      link.appendChild(dt);
      link.appendChild(tt);
      sidebarListEl.appendChild(link);
    });
  }
  function buildRelatedCard(rel) {
    const card = document.createElement("a");
    card.href = "article.html?slug=" + encodeURIComponent(rel.slug);
    card.className = "article-card";
    if (rel.image) {
      const media = document.createElement("div");
      media.className = "article-card__image article-card__image--press";
      const pic = document.createElement("picture");
      const src = document.createElement("source");
      src.type = "image/webp";
      src.srcset = rel.image.replace(/\.(jpe?g|png)$/i, ".webp");
      const img = document.createElement("img");
      img.src = rel.image;
      img.alt = rel.imageAlt || rel.title;
      img.loading = "lazy";
      img.decoding = "async";
      pic.appendChild(src);
      pic.appendChild(img);
      media.appendChild(pic);
      card.appendChild(media);
    } else {
      const cover = document.createElement("div");
      const themeClass = rel.coverTheme === "navy" ? " article-card__cover--navy" : rel.coverTheme === "teal" ? " article-card__cover--teal" : "";
      cover.className = "article-card__cover" + themeClass;
      const kicker = document.createElement("span");
      kicker.className = "article-card__cover-kicker";
      kicker.textContent = rel.coverKicker || rel.tag;
      const topic = document.createElement("span");
      topic.className = "article-card__cover-topic";
      topic.textContent = rel.coverTopic || rel.title;
      cover.appendChild(kicker);
      cover.appendChild(topic);
      card.appendChild(cover);
    }
    const body = document.createElement("div");
    body.className = "article-card__body";
    const meta = document.createElement("div");
    meta.className = "article-card__meta";
    const tag = document.createElement("span");
    tag.className = "article-card__tag";
    tag.textContent = rel.tag;
    const dt = document.createElement("span");
    dt.textContent = rel.date;
    meta.appendChild(tag);
    meta.appendChild(dt);
    const h3 = document.createElement("h3");
    h3.className = "article-card__title";
    setLangAttr(h3, rel.lang);
    h3.textContent = rel.title;
    const ex = document.createElement("p");
    ex.className = "article-card__excerpt";
    setLangAttr(ex, rel.lang);
    ex.textContent = rel.excerpt;
    const rd = document.createElement("span");
    rd.className = "article-card__read";
    rd.textContent = "Read Full Article \u2192";
    body.appendChild(meta);
    body.appendChild(h3);
    body.appendChild(ex);
    body.appendChild(rd);
    card.appendChild(body);
    return card;
  }
  function initArticleReader() {
    const readerTitleEl = document.getElementById("articleReaderTitle");
    const readerBodyEl = document.getElementById("articleReaderBody");
    const articles = window.VENUS_ARTICLES;
    if (!readerTitleEl || !readerBodyEl || !Array.isArray(articles) || !articles.length) return;
    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get("slug") || articles[0].slug;
    const currentIdx = Math.max(
      0,
      articles.findIndex((item) => item.slug === requestedSlug)
    );
    const art = articles[currentIdx];
    renderArticleHeaderMeta(art);
    readerTitleEl.textContent = art.title;
    setLangAttr(readerTitleEl, art.lang);
    renderArticleHero(art);
    renderArticleBodyAndTakeaways(art, readerBodyEl);
    renderAdjacentAndSidebar(articles, currentIdx, art);
    const relatedGridEl = document.getElementById("relatedArticlesGrid");
    if (relatedGridEl) {
      relatedGridEl.innerHTML = "";
      articles.filter((item) => item.slug !== art.slug).slice(0, 3).forEach((rel) => relatedGridEl.appendChild(buildRelatedCard(rel)));
    }
    syncScrollLayout();
  }
  function initArticles() {
    initArticleFilter();
    initArticleReader();
  }

  // src/js/main.js
  function activateDeferredFonts() {
    const fontSheet = document.getElementById("googleFontsCss");
    if (fontSheet && fontSheet.media !== "all") {
      fontSheet.media = "all";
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
})();
