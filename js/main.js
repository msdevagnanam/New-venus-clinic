/* ==========================================================================
   NEW VENUS CLINIC — Main JavaScript
   Scroll animations, header behavior, mobile navigation, booking & form UX
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. LENIS SMOOTH SCROLL CONTROLLER, HEADER SCROLL & SCROLL PROGRESS
  // =========================================================================
  const header = document.getElementById('header');
  const backToTopBtn = document.getElementById('backToTop');

  let lenis = null;
  let isHeaderScrolled = false;
  let isBackTopVisible = false;
  let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - (window.innerHeight || 900));
  let lastProgress = -1;

  function measureScrollMetrics() {
    const vh = window.innerHeight || 900;
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  }

  // Inject slim top reading progress indicator (isolated fixed compositor layer)
  let progressBar = document.querySelector('.scroll-progress');
  if (!progressBar && !prefersReducedMotion) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progressBar);
  }

  function updateScrollEffects(scrollY) {
    const y = typeof scrollY === 'number' ? scrollY : window.scrollY;

    // Header scroll hysteresis prevents jitter near the transition threshold
    if (header) {
      if (!isHeaderScrolled && y > 48) {
        isHeaderScrolled = true;
        header.classList.add('scrolled');
      } else if (isHeaderScrolled && y < 16) {
        isHeaderScrolled = false;
        header.classList.remove('scrolled');
      }
    }

    if (backToTopBtn) {
      const nextTopVisible = y > 320;
      if (nextTopVisible !== isBackTopVisible) {
        isBackTopVisible = nextTopVisible;
        backToTopBtn.classList.toggle('visible', nextTopVisible);
      }
    }

    if (progressBar) {
      const limit = lenis && lenis.limit > 0 ? lenis.limit : cachedMaxScroll;
      const progress = Math.min(1, Math.max(0, y / Math.max(1, limit)));
      if (Math.abs(progress - lastProgress) >= 0.0005) {
        lastProgress = progress;
        progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      }
    }
  }

  measureScrollMetrics();
  window.addEventListener(
    'resize',
    function () {
      measureScrollMetrics();
      if (lenis) lenis.resize();
    },
    { passive: true }
  );
  window.addEventListener('load', function () {
    measureScrollMetrics();
    if (lenis) lenis.resize();
    updateScrollEffects(window.scrollY);
  });

  if (!prefersReducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.25,
    });

    window.__lenis = lenis;

    lenis.on('scroll', function (e) {
      updateScrollEffects(e.scroll);
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  } else {
    window.addEventListener(
      'scroll',
      function () {
        updateScrollEffects(window.scrollY);
      },
      { passive: true }
    );
  }

  updateScrollEffects(window.scrollY);

  function smoothScrollTo(target, offsetPx, durationSec) {
    if (lenis && !prefersReducedMotion) {
      lenis.scrollTo(target, {
        offset: offsetPx || 0,
        duration: typeof durationSec === 'number' ? durationSec : 0.85,
      });
    } else if (typeof target === 'number') {
      window.scrollTo({
        top: target,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      const top = target.getBoundingClientRect().top + window.pageYOffset + (offsetPx || 0);
      window.scrollTo({
        top: top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      smoothScrollTo(0, 0, 0.55);
    });
  }

  function syncScrollLayout() {
    measureScrollMetrics();
    if (lenis) lenis.resize();
    updateScrollEffects(lenis ? lenis.scroll : window.scrollY);
  }

  // Keep Lenis & cached height synced only when accordions expand/collapse
  document.querySelectorAll('details').forEach(function (det) {
    det.addEventListener('toggle', function () {
      setTimeout(syncScrollLayout, 60);
    });
  });

  // =========================================================================
  // 2. MOBILE NAVIGATION
  // =========================================================================
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  let mobileBackdrop = null;
  let setMobileSubmenuOpen = null;

  function closeMobileNav() {
    if (!menuToggle || !mobileNav) return;
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    if (mobileBackdrop) mobileBackdrop.classList.remove('open');
    if (typeof setMobileSubmenuOpen === 'function') setMobileSubmenuOpen(false);
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  }

  if (menuToggle && mobileNav) {
    mobileNav.setAttribute('data-lenis-prevent', '');
    // Wire collapsible Services submenu inside tablet/mobile drawer
    const mobileAccordion = mobileNav.querySelector('.mobile-nav__accordion');
    const mobileSubToggle = mobileNav.querySelector('.mobile-nav__sub-toggle');
    const mobileSubPanel = mobileNav.querySelector('.mobile-nav__sub');

    setMobileSubmenuOpen = function (open) {
      if (!mobileAccordion || !mobileSubToggle || !mobileSubPanel) return;
      mobileAccordion.classList.toggle('open', open);
      mobileSubToggle.setAttribute('aria-expanded', String(open));
      mobileSubPanel.setAttribute('aria-hidden', String(!open));
    };

    if (mobileAccordion && mobileSubToggle && mobileSubPanel) {
      setMobileSubmenuOpen(false);
      mobileSubToggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        setMobileSubmenuOpen(!mobileAccordion.classList.contains('open'));
      });
    }
    // Inject dimmed backdrop for tablet slide-over drawer
    mobileBackdrop = document.createElement('div');
    mobileBackdrop.className = 'mobile-nav-backdrop';
    mobileBackdrop.setAttribute('aria-hidden', 'true');
    mobileNav.parentNode.insertBefore(mobileBackdrop, mobileNav);
    mobileBackdrop.addEventListener('click', closeMobileNav);

    // Inject accessible top drawer bar with clinic brand & close button
    if (!mobileNav.querySelector('.mobile-nav__header')) {
      const drawerHeader = document.createElement('div');
      drawerHeader.className = 'mobile-nav__header';
      drawerHeader.innerHTML =
        '<a href="index.html" class="mobile-nav__brand" aria-label="New Venus Clinic Home">' +
        '<img src="assets/images/logo.jpg" alt="New Venus Clinic" width="140" height="37">' +
        '</a>' +
        '<button type="button" class="mobile-nav__close" aria-label="Close navigation menu">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20" aria-hidden="true">' +
        '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' +
        '</svg></button>';
      mobileNav.insertBefore(drawerHeader, mobileNav.firstChild);
      drawerHeader.querySelector('.mobile-nav__close').addEventListener('click', function () {
        closeMobileNav();
        menuToggle.focus();
      });
    }

    // Inject quick clinic contact summary into mobile/tablet drawer if not present
    const drawerCta = mobileNav.querySelector('.mobile-nav__cta');
    if (drawerCta && !mobileNav.querySelector('.mobile-nav__quick-info')) {
      const quickInfo = document.createElement('div');
      quickInfo.className = 'mobile-nav__quick-info';
      quickInfo.innerHTML =
        '<div class="mobile-nav__info-row"><span>OPD Hours</span><strong>10 AM – 12:30 PM &bull; 6 PM – 9 PM</strong></div>' +
        '<div class="mobile-nav__info-links">' +
        '<a href="tel:+917708317826">Call +91 77083 17826</a>' +
        '<a href="https://wa.me/918148070207" target="_blank" rel="noopener noreferrer">WhatsApp Desk</a>' +
        '</div>';
      mobileNav.insertBefore(quickInfo, drawerCta);
    }

    mobileNav.setAttribute('aria-hidden', 'true');

    // Highlight current route inside tablet/mobile drawer
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    mobileNav.querySelectorAll('.mobile-nav__link').forEach(function (link) {
      const linkHref = (link.getAttribute('href') || '').split('#')[0] || 'index.html';
      if (linkHref === currentFile) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });

    menuToggle.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      if (mobileBackdrop) mobileBackdrop.classList.toggle('open', isOpen);
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', function (e) {
      if (
        mobileNav.classList.contains('open') &&
        !mobileNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeMobileNav();
        menuToggle.focus();
      }
    });
  }

  // =========================================================================
  // 2B. ACCESSIBLE SERVICES DROPDOWN (Keyboard & Click Support)
  // =========================================================================
  const dropdown = document.querySelector('.nav-dropdown');
  const dropdownCaret = document.querySelector('.nav-dropdown__caret');

  function setDropdownOpen(open) {
    if (!dropdown) return;
    dropdown.classList.toggle('open', open);
    if (dropdownCaret) {
      dropdownCaret.setAttribute('aria-expanded', String(open));
    }
  }

  if (dropdown && dropdownCaret) {
    dropdownCaret.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setDropdownOpen(!dropdown.classList.contains('open'));
    });

    dropdown.addEventListener('focusout', function (e) {
      if (!dropdown.contains(e.relatedTarget)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('click', function (e) {
      if (!dropdown.contains(e.target)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dropdown.classList.contains('open')) {
        setDropdownOpen(false);
        dropdownCaret.focus();
      }
    });
  }

  // =========================================================================
  // 3. SCROLL REVEAL ANIMATIONS
  // =========================================================================
  const revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger';
  const revealElements = document.querySelectorAll(revealSelector);

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  } else if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px 120px 0px',
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // =========================================================================
  // 4. LENIS-POWERED SMOOTH SCROLL FOR ANCHOR LINKS & INITIAL HASH
  // =========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        smoothScrollTo(target, -(headerHeight + 20), 0.9);
      }
    });
  });

  if (window.location.hash && lenis && !prefersReducedMotion) {
    const hashTarget = document.querySelector(window.location.hash);
    if (hashTarget) {
      setTimeout(function () {
        const headerHeight = header ? header.offsetHeight : 0;
        smoothScrollTo(hashTarget, -(headerHeight + 20), 0.85);
      }, 120);
    }
  }

  // =========================================================================
  // 5. ACTIVE NAV LINK HIGHLIGHTING
  // =========================================================================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const doctorProfilePages = new Set([
    'dr-c-r-madhu-prabhu-doss.html',
    'dr-shanmuga-ashok.html',
    'dr-madhavan.html',
    'dr-vadhana.html'
  ]);
  const effectivePage = doctorProfilePages.has(currentPage)
    ? 'doctors.html'
    : currentPage === 'article.html'
    ? 'articles.html'
    : currentPage;
  document.querySelectorAll('.header__nav-link, .mobile-nav__link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === effectivePage) {
      link.classList.add('active');
    } else if (href && !href.startsWith('#')) {
      link.classList.remove('active');
    }
  });

  // Minimum today constraint for appointment dates & query param prefill
  const params = new URLSearchParams(window.location.search);
  const doctorSelect = document.getElementById('appointmentDoctor');
  const visitReason = document.getElementById('appointmentReason');
  const todayIso = new Date().toISOString().split('T')[0];

  ['appointmentDate', 'homeAppointmentDate'].forEach(function (dateId) {
    const el = document.getElementById(dateId);
    if (el) el.setAttribute('min', todayIso);
  });

  if (doctorSelect && params.has('doctor')) {
    const docParam = params.get('doctor');
    Array.from(doctorSelect.options).forEach(function (opt) {
      if (opt.value === docParam) {
        doctorSelect.value = docParam;
      }
    });
  }

  if (visitReason && params.has('package')) {
    const pkgParam = params.get('package');
    const pkgLabel =
      pkgParam === 'advanced'
        ? 'Master Health Check-Up: Advanced Package (Active Care)'
        : pkgParam === 'basic'
          ? 'Master Health Check-Up: Basic Package (Smart Check)'
          : pkgParam;
    visitReason.value = 'Interested in ' + pkgLabel + '.';
  }

  if (visitReason && params.has('service') && !visitReason.value) {
    visitReason.value = 'Inquiry / booking for: ' + params.get('service');
  }

  // =========================================================================
  // 7. FORM VALIDATION & STATIC REQUEST HANDLER (WhatsApp / Email Dispatch)
  // =========================================================================
  function validateForm(form) {
    let isValid = true;
    let firstInvalid = null;

    form.querySelectorAll('[required]').forEach(function (field) {
      const value = field.value.trim();
      const isEmailInvalid = field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (!value || isEmailInvalid) {
        isValid = false;
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = field;
      } else {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
      }
    });

    if (!isValid && firstInvalid) {
      firstInvalid.focus();
    }

    return isValid;
  }

  function applyDispatchLinks(waBtn, mailBtn, subject, messageText) {
    if (waBtn) {
      waBtn.href = 'https://wa.me/918148070207?text=' + encodeURIComponent(messageText);
    }
    if (mailBtn) {
      mailBtn.href =
        'mailto:newvenusclinic2021@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(messageText);
    }
  }

  function bindAppointmentForm(config) {
    const form = document.getElementById(config.formId);
    const feedback = document.getElementById(config.feedbackId);
    if (!form || !feedback) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;

      const name = (document.getElementById(config.nameId)?.value || '').trim();
      const phone = (document.getElementById(config.phoneId)?.value || '').trim();
      const email = config.emailId ? (document.getElementById(config.emailId)?.value || '').trim() : '';
      const age = config.ageId ? (document.getElementById(config.ageId)?.value || '').trim() : '';
      const docEl = document.getElementById(config.doctorId);
      const doctorText = docEl ? docEl.options[docEl.selectedIndex]?.text || '' : '';
      const date = (document.getElementById(config.dateId)?.value || '').trim();
      const slotEl = document.getElementById(config.slotId);
      const slotText = slotEl ? slotEl.options[slotEl.selectedIndex]?.text || '' : '';
      const reason = config.reasonId ? (document.getElementById(config.reasonId)?.value || '').trim() : '';

      const summaryLines = [
        'Hello New Venus Clinic, I would like to request an at-clinic appointment:',
        'Name: ' + name,
        'WhatsApp / Phone: ' + phone,
        age ? 'Age: ' + age + ' years' : '',
        email ? 'Email: ' + email : '',
        doctorText ? 'Doctor: ' + doctorText : '',
        date ? 'Preferred Date: ' + date : '',
        slotText ? 'Preferred Slot: ' + slotText : '',
        reason ? 'Reason / Notes: ' + reason : '',
      ].filter(Boolean);

      applyDispatchLinks(
        document.getElementById(config.waBtnId),
        document.getElementById(config.mailBtnId),
        'Appointment Request — ' + name,
        summaryLines.join('\n')
      );

      const summaryEl = document.getElementById(config.summaryId);
      if (summaryEl) {
        summaryEl.textContent =
          name +
          (age ? ' (Age ' + age + ')' : '') +
          (doctorText ? ' • ' + doctorText : '') +
          (date ? ' • ' + date : '') +
          (slotText ? ' (' + slotText + ')' : '');
      }

      feedback.classList.add('is-visible');
      measureScrollMetrics();
      if (lenis) lenis.resize();
      smoothScrollTo(feedback, -(header ? header.offsetHeight + 28 : 110), 0.6);
    });
  }

  document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(function (input) {
    input.addEventListener('input', function () {
      if (this.classList.contains('error') && this.value.trim()) {
        this.classList.remove('error');
        this.removeAttribute('aria-invalid');
      }
    });
  });

  bindAppointmentForm({
    formId: 'appointmentForm',
    feedbackId: 'appointmentFeedback',
    summaryId: 'appointmentSummary',
    waBtnId: 'appointmentWaBtn',
    mailBtnId: 'appointmentMailBtn',
    nameId: 'patientName',
    phoneId: 'patientPhone',
    emailId: 'patientEmail',
    doctorId: 'appointmentDoctor',
    dateId: 'appointmentDate',
    slotId: 'appointmentSlot',
    reasonId: 'appointmentReason',
  });

  bindAppointmentForm({
    formId: 'homeAppointmentForm',
    feedbackId: 'homeAppointmentFeedback',
    summaryId: 'homeAppointmentSummary',
    waBtnId: 'homeAppointmentWaBtn',
    mailBtnId: 'homeAppointmentMailBtn',
    nameId: 'homePatientName',
    phoneId: 'homePatientWhatsapp',
    ageId: 'homePatientAge',
    doctorId: 'homeAppointmentDoctor',
    dateId: 'homeAppointmentDate',
    slotId: 'homeAppointmentSlot',
  });

  // Contact Inquiry Form
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');

  if (contactForm && contactFeedback) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(contactForm)) return;

      const name = (document.getElementById('contactName')?.value || '').trim();
      const phone = (document.getElementById('contactPhone')?.value || '').trim();
      const email = (document.getElementById('contactEmail')?.value || '').trim();
      const subjectEl = document.getElementById('contactSubject');
      const subjectText = subjectEl ? subjectEl.options[subjectEl.selectedIndex]?.text || 'General Inquiry' : 'General Inquiry';
      const message = (document.getElementById('contactMessage')?.value || '').trim();

      const summaryLines = [
        'Hello New Venus Clinic (' + subjectText + '):',
        'Name: ' + name,
        'Phone: ' + phone,
        email ? 'Email: ' + email : '',
        'Message: ' + message,
      ].filter(Boolean);

      applyDispatchLinks(
        document.getElementById('contactWaBtn'),
        document.getElementById('contactMailBtn'),
        subjectText + ' — ' + name,
        summaryLines.join('\n')
      );

      contactFeedback.classList.add('is-visible');
      measureScrollMetrics();
      if (lenis) lenis.resize();
      smoothScrollTo(contactFeedback, -(header ? header.offsetHeight + 28 : 110), 0.6);
    });
  }

  // Homepage Monthly Heart Health Newsletter Form
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');

  if (newsletterForm && newsletterStatus) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(newsletterForm)) {
        newsletterStatus.textContent = 'Please enter a valid email address to subscribe.';
        return;
      }

      const emailVal = (document.getElementById('newsletterEmail')?.value || '').trim();
      const mailHref =
        'mailto:newvenusclinic2021@gmail.com?subject=' +
        encodeURIComponent('Newsletter Subscription — New Venus Clinic') +
        '&body=' +
        encodeURIComponent('Please add my email to the New Venus Clinic monthly heart health newsletter: ' + emailVal);

      newsletterStatus.innerHTML =
        'Thank you — ' +
        emailVal.replace(/[<>&"']/g, '') +
        ' is queued for our monthly updates. <a href="' +
        mailHref +
        '" style="text-decoration:underline;color:var(--color-navy);font-weight:600;">Confirm via email desk</a>';
      newsletterForm.reset();
    });
  }

  // =========================================================================
  // 8. STAT COUNTER ANIMATION
  // =========================================================================
  const counters = document.querySelectorAll('.hero__stat-value, .stat-band__value');
  counters.forEach(function (counter) {
    const raw = counter.textContent.trim();
    const match = raw.match(/^(\d+)(.*)$/);
    if (!match || prefersReducedMotion) return;

    const target = parseInt(match[1], 10);
    const suffix = match[2] || '';
    let startTime = null;
    const duration = 900;

    function tick(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        counter.textContent = raw;
      }
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) {
            requestAnimationFrame(tick);
            obs.unobserve(counter);
          }
        },
        { threshold: 0.5 }
      );
      obs.observe(counter);
    }
  });

  // =========================================================================
  // 9. TESTIMONIALS CAROUSEL / SLIDER
  // =========================================================================
  document.querySelectorAll('.testimonial-slider').forEach(function (sliderEl) {
    const sectionEl = sliderEl.closest('.testimonials') || sliderEl.parentElement;
    const trackEl = sliderEl.querySelector('.testimonial-slider__track');
    const dotsWrap = sliderEl.querySelector('.testimonial-slider__dots');
    const prevBtn = sectionEl ? sectionEl.querySelector('#testimonialPrev, [data-slider-prev]') : null;
    const nextBtn = sectionEl ? sectionEl.querySelector('#testimonialNext, [data-slider-next]') : null;

    if (!trackEl) return;

    const slides = Array.from(trackEl.querySelectorAll('.testimonial-slider__slide'));
    let currentIndex = 0;
    let autoplayTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    function getVisibleCount() {
      return window.innerWidth <= 720 ? 1 : 2;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getVisibleCount());
    }

    function renderDots() {
      if (!dotsWrap) return;
      const totalStops = getMaxIndex() + 1;
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalStops; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'testimonial-slider__dot' + (i === currentIndex ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to testimonial slide ' + (i + 1));
        dot.setAttribute('aria-pressed', String(i === currentIndex));
        dot.addEventListener('click', function () {
          goToSlide(i);
          restartAutoplay();
        });
        dotsWrap.appendChild(dot);
      }
    }

    function syncTrack() {
      const maxIdx = getMaxIndex();
      if (currentIndex > maxIdx) currentIndex = maxIdx;
      if (currentIndex < 0) currentIndex = 0;
      const baseOffset = slides[0] ? slides[0].offsetLeft : 0;
      const targetSlide = slides[currentIndex];
      const offset = targetSlide ? targetSlide.offsetLeft - baseOffset : 0;
      trackEl.style.transform = 'translate3d(-' + offset + 'px, 0, 0)';

      if (dotsWrap) {
        dotsWrap.querySelectorAll('.testimonial-slider__dot').forEach(function (dot, idx) {
          const active = idx === currentIndex;
          dot.classList.toggle('active', active);
          dot.setAttribute('aria-pressed', String(active));
        });
      }
    }

    function goToSlide(idx) {
      const maxIdx = getMaxIndex();
      if (idx > maxIdx) {
        currentIndex = 0;
      } else if (idx < 0) {
        currentIndex = maxIdx;
      } else {
        currentIndex = idx;
      }
      syncTrack();
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      if (prefersReducedMotion || slides.length <= getVisibleCount()) return;
      stopAutoplay();
      autoplayTimer = setInterval(function () {
        if (!document.hidden) {
          goToSlide(currentIndex + 1);
        }
      }, 5500);
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1);
        restartAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1);
        restartAutoplay();
      });
    }

    sliderEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentIndex - 1);
        restartAutoplay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentIndex + 1);
        restartAutoplay();
      }
    });

    sliderEl.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    sliderEl.addEventListener(
      'touchend',
      function (e) {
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
    sliderEl.addEventListener('focusout', function (e) {
      if (!sliderEl.contains(e.relatedTarget)) {
        startAutoplay();
      }
    });

    window.addEventListener(
      'resize',
      function () {
        renderDots();
        syncTrack();
      },
      { passive: true }
    );

    renderDots();
    syncTrack();
    startAutoplay();
  });

  // =========================================================================
  // 10. SMOOTH FAQ ACCORDION CONTROLLER
  // =========================================================================
  document.querySelectorAll('details.faq-item').forEach(function (details) {
    const summary = details.querySelector(':scope > summary');
    if (!summary) return;

    const bodyEl = document.createElement('div');
    bodyEl.className = 'faq-item__body';
    const contentEl = document.createElement('div');
    contentEl.className = 'faq-item__content';

    const contentNodes = [];
    Array.from(details.childNodes).forEach(function (node) {
      if (node !== summary) {
        contentNodes.push(node);
      }
    });
    contentNodes.forEach(function (node) {
      contentEl.appendChild(node);
    });
    bodyEl.appendChild(contentEl);
    details.appendChild(bodyEl);

    const iconEl = document.createElement('span');
    iconEl.className = 'faq-item__icon';
    iconEl.setAttribute('aria-hidden', 'true');
    summary.appendChild(iconEl);

    details.classList.add('faq-animated');

    let animToken = 0;
    let fallbackTimer = null;

    if (details.open) {
      details.classList.add('is-open');
      bodyEl.style.height = '';
    } else {
      bodyEl.style.height = '0px';
    }

    function finishAnimation(token, isOpenState) {
      if (token !== animToken) return;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      details.classList.remove('is-closing');
      if (isOpenState) {
        bodyEl.style.height = '';
      } else {
        details.open = false;
        bodyEl.style.height = '0px';
      }
      syncScrollLayout();
    }

    bodyEl.addEventListener('transitionend', function (e) {
      if (e.target !== bodyEl || e.propertyName !== 'height') return;
      finishAnimation(animToken, details.classList.contains('is-open'));
    });

    summary.addEventListener('click', function (e) {
      e.preventDefault();
      animToken += 1;
      const myToken = animToken;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }

      const willOpen = !details.classList.contains('is-open');

      if (prefersReducedMotion) {
        details.classList.toggle('is-open', willOpen);
        details.classList.remove('is-closing');
        details.open = willOpen;
        bodyEl.style.height = willOpen ? '' : '0px';
        syncScrollLayout();
        return;
      }

      if (willOpen) {
        const startH = details.open ? bodyEl.getBoundingClientRect().height : 0;
        details.classList.remove('is-closing');
        details.open = true;
        bodyEl.style.height = 'auto';
        const targetH = bodyEl.scrollHeight;
        bodyEl.style.height = startH + 'px';
        void bodyEl.offsetHeight;

        details.classList.add('is-open');
        bodyEl.style.height = targetH + 'px';
        fallbackTimer = setTimeout(function () {
          finishAnimation(myToken, true);
        }, 430);
      } else {
        const startH = bodyEl.getBoundingClientRect().height;
        details.classList.add('is-closing');
        details.classList.remove('is-open');
        bodyEl.style.height = startH + 'px';
        void bodyEl.offsetHeight;

        bodyEl.style.height = '0px';
        fallbackTimer = setTimeout(function () {
          finishAnimation(myToken, false);
        }, 430);
      }
    });
  });

  // =========================================================================
  // 11. ARTICLES CATALOG FILTERING & FULL ARTICLE READER
  // =========================================================================
  const articleFilterButtons = document.querySelectorAll('[data-article-filter]');
  const articlesCatalogGrid = document.getElementById('articlesCatalogGrid');
  const articlesCountLabel = document.getElementById('articlesCountLabel');

  if (articleFilterButtons.length && articlesCatalogGrid) {
    const articleCards = Array.from(articlesCatalogGrid.querySelectorAll('.article-card'));

    articleFilterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-article-filter') || 'all';
        articleFilterButtons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });

        let visibleCount = 0;
        articleCards.forEach(function (card) {
          const cats = (card.getAttribute('data-category') || '').split(/\s+/);
          const show = filter === 'all' || cats.includes(filter);
          card.classList.toggle('is-hidden-filter', !show);
          if (show) visibleCount += 1;
        });

        if (articlesCountLabel) {
          articlesCountLabel.textContent = 'Showing ' + visibleCount + (visibleCount === 1 ? ' article' : ' articles');
        }
        syncScrollLayout();
      });
    });
  }

  const readerTitleEl = document.getElementById('articleReaderTitle');
  const readerBodyEl = document.getElementById('articleReaderBody');

  if (readerTitleEl && readerBodyEl && Array.isArray(window.VENUS_ARTICLES) && window.VENUS_ARTICLES.length) {
    const articles = window.VENUS_ARTICLES;
    const requestedSlug = params.get('slug') || articles[0].slug;
    const currentIdx = Math.max(
      0,
      articles.findIndex(function (item) {
        return item.slug === requestedSlug;
      })
    );
    const art = articles[currentIdx];

    document.title = art.title + ' — New Venus Clinic';

    const breadcrumbTagEl = document.getElementById('articleBreadcrumbTag');
    const bannerTitleEl = document.getElementById('articleBannerTitle');
    const bannerSubEl = document.getElementById('articleBannerSub');
    const readerTagEl = document.getElementById('articleReaderTag');
    const readerDateEl = document.getElementById('articleReaderDate');
    const readerTimeEl = document.getElementById('articleReaderReadTime');
    const readerSourceEl = document.getElementById('articleReaderSource');
    const heroWrapEl = document.getElementById('articleHeroWrap');
    const takeawaysListEl = document.getElementById('articleTakeawaysList');
    const sidebarListEl = document.getElementById('articleSidebarList');
    const relatedGridEl = document.getElementById('relatedArticlesGrid');
    const adjacentWrapEl = document.getElementById('articleAdjacentLinks');

    if (breadcrumbTagEl) breadcrumbTagEl.textContent = art.tag;
    if (bannerTitleEl) {
      bannerTitleEl.textContent = art.title;
      if (art.lang && art.lang !== 'en') bannerTitleEl.setAttribute('lang', art.lang);
      else bannerTitleEl.removeAttribute('lang');
    }
    if (bannerSubEl) bannerSubEl.textContent = art.excerpt;
    if (readerTagEl) readerTagEl.textContent = art.badge || art.tag;
    if (readerDateEl) readerDateEl.textContent = art.date;
    if (readerTimeEl) readerTimeEl.textContent = art.readTime;
    if (readerSourceEl) readerSourceEl.innerHTML = art.source;

    readerTitleEl.textContent = art.title;
    if (art.lang && art.lang !== 'en') readerTitleEl.setAttribute('lang', art.lang);
    else readerTitleEl.removeAttribute('lang');

    if (heroWrapEl) {
      heroWrapEl.innerHTML = '';
      if (art.image) {
        const img = document.createElement('img');
        img.src = art.image;
        img.alt = art.imageAlt || art.title;
        img.decoding = 'async';
        heroWrapEl.appendChild(img);
        if (art.imageCaption) {
          const cap = document.createElement('figcaption');
          cap.className = 'article-reader__hero-caption';
          cap.innerHTML = art.imageCaption;
          heroWrapEl.appendChild(cap);
        }
      } else {
        const cover = document.createElement('div');
        cover.className =
          'article-card__cover' +
          (art.coverTheme === 'navy'
            ? ' article-card__cover--navy'
            : art.coverTheme === 'teal'
            ? ' article-card__cover--teal'
            : '');
        cover.style.minHeight = '210px';
        cover.style.borderRadius = '0';
        const kicker = document.createElement('span');
        kicker.className = 'article-card__cover-kicker';
        kicker.textContent = art.coverKicker || art.tag;
        const topic = document.createElement('span');
        topic.className = 'article-card__cover-topic';
        topic.style.fontSize = 'clamp(1.25rem, 2vw, 1.65rem)';
        topic.textContent = art.coverTopic || art.title;
        cover.appendChild(kicker);
        cover.appendChild(topic);
        heroWrapEl.appendChild(cover);
      }
    }

    readerBodyEl.innerHTML = '';
    if (art.lang && art.lang !== 'en') readerBodyEl.setAttribute('lang', art.lang);
    else readerBodyEl.removeAttribute('lang');

    (art.paragraphs || []).forEach(function (paraText) {
      const p = document.createElement('p');
      p.textContent = paraText;
      readerBodyEl.appendChild(p);
    });

    if (takeawaysListEl) {
      takeawaysListEl.innerHTML = '';
      if (art.lang && art.lang !== 'en') takeawaysListEl.setAttribute('lang', art.lang);
      else takeawaysListEl.removeAttribute('lang');

      (art.takeaways || []).forEach(function (point) {
        const li = document.createElement('li');
        li.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
        const span = document.createElement('span');
        span.textContent = point;
        li.appendChild(span);
        takeawaysListEl.appendChild(li);
      });
    }

    if (adjacentWrapEl) {
      adjacentWrapEl.innerHTML = '';
      if (currentIdx > 0) {
        const prevArt = articles[currentIdx - 1];
        const prevLink = document.createElement('a');
        prevLink.href = 'article.html?slug=' + encodeURIComponent(prevArt.slug);
        prevLink.className = 'btn btn--outline btn--sm';
        prevLink.textContent = '← Previous Article';
        adjacentWrapEl.appendChild(prevLink);
      }
      if (currentIdx < articles.length - 1) {
        const nextArt = articles[currentIdx + 1];
        const nextLink = document.createElement('a');
        nextLink.href = 'article.html?slug=' + encodeURIComponent(nextArt.slug);
        nextLink.className = 'btn btn--primary btn--sm';
        nextLink.textContent = 'Next Article →';
        adjacentWrapEl.appendChild(nextLink);
      }
    }

    if (sidebarListEl) {
      sidebarListEl.innerHTML = '';
      articles.slice(0, 8).forEach(function (item) {
        const link = document.createElement('a');
        link.href = 'article.html?slug=' + encodeURIComponent(item.slug);
        link.className = 'article-sidebar-post' + (item.slug === art.slug ? ' is-current' : '');
        const dt = document.createElement('span');
        dt.className = 'article-sidebar-post__date';
        dt.textContent = item.date + ' • ' + item.tag;
        const tt = document.createElement('span');
        tt.className = 'article-sidebar-post__title';
        if (item.lang && item.lang !== 'en') tt.setAttribute('lang', item.lang);
        tt.textContent = item.title;
        link.appendChild(dt);
        link.appendChild(tt);
        sidebarListEl.appendChild(link);
      });
    }

    if (relatedGridEl) {
      relatedGridEl.innerHTML = '';
      const relatedPool = articles
        .filter(function (item) {
          return item.slug !== art.slug;
        })
        .slice(0, 3);

      relatedPool.forEach(function (rel) {
        const card = document.createElement('a');
        card.href = 'article.html?slug=' + encodeURIComponent(rel.slug);
        card.className = 'article-card';

        if (rel.image) {
          const media = document.createElement('div');
          media.className = 'article-card__image article-card__image--press';
          const img = document.createElement('img');
          img.src = rel.image;
          img.alt = rel.imageAlt || rel.title;
          img.decoding = 'async';
          media.appendChild(img);
          card.appendChild(media);
        } else {
          const cover = document.createElement('div');
          cover.className =
            'article-card__cover' +
            (rel.coverTheme === 'navy'
              ? ' article-card__cover--navy'
              : rel.coverTheme === 'teal'
              ? ' article-card__cover--teal'
              : '');
          const kicker = document.createElement('span');
          kicker.className = 'article-card__cover-kicker';
          kicker.textContent = rel.coverKicker || rel.tag;
          const topic = document.createElement('span');
          topic.className = 'article-card__cover-topic';
          topic.textContent = rel.coverTopic || rel.title;
          cover.appendChild(kicker);
          cover.appendChild(topic);
          card.appendChild(cover);
        }

        const body = document.createElement('div');
        body.className = 'article-card__body';
        const meta = document.createElement('div');
        meta.className = 'article-card__meta';
        const tag = document.createElement('span');
        tag.className = 'article-card__tag';
        tag.textContent = rel.tag;
        const dt = document.createElement('span');
        dt.textContent = rel.date;
        meta.appendChild(tag);
        meta.appendChild(dt);

        const h3 = document.createElement('h3');
        h3.className = 'article-card__title';
        if (rel.lang && rel.lang !== 'en') h3.setAttribute('lang', rel.lang);
        h3.textContent = rel.title;

        const ex = document.createElement('p');
        ex.className = 'article-card__excerpt';
        if (rel.lang && rel.lang !== 'en') ex.setAttribute('lang', rel.lang);
        ex.textContent = rel.excerpt;

        const rd = document.createElement('span');
        rd.className = 'article-card__read';
        rd.textContent = 'Read Full Article →';

        body.appendChild(meta);
        body.appendChild(h3);
        body.appendChild(ex);
        body.appendChild(rd);
        card.appendChild(body);
        relatedGridEl.appendChild(card);
      });
    }

    syncScrollLayout();
  }
})();
