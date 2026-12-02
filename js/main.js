/* ==========================================================================
   NEW VENUS CLINIC — Main JavaScript
   Scroll animations, header behavior, mobile navigation, booking & form UX
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. HEADER SCROLL BEHAVIOR & BACK TO TOP BUTTON
  // =========================================================================
  const header = document.getElementById('header');
  const backToTopBtn = document.getElementById('backToTop');

  function handleWindowScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', y > 320);
    }
  }

  window.addEventListener('scroll', handleWindowScroll, { passive: true });
  handleWindowScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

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
  }

  if (menuToggle && mobileNav) {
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
        rootMargin: '0px 0px 0px 0px',
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // =========================================================================
  // 4. SMOOTH SCROLL FOR SAME-PAGE ANCHOR LINKS
  // =========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header ? header.offsetHeight : 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
        window.scrollTo({
          top: targetPosition,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    });
  });

  // =========================================================================
  // 5. ACTIVE NAV LINK HIGHLIGHTING
  // =========================================================================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.header__nav-link, .mobile-nav__link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else if (href && !href.startsWith('#')) {
      link.classList.remove('active');
    }
  });

  // =========================================================================
  // 6. APPOINTMENT PAGE PRE-FILL FROM QUERY PARAMS (?doctor= & ?package=)
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const doctorSelect = document.getElementById('appointmentDoctor');
  const visitReason = document.getElementById('appointmentReason');
  const dateInput = document.getElementById('appointmentDate');

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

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

  document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(function (input) {
    input.addEventListener('input', function () {
      if (this.classList.contains('error') && this.value.trim()) {
        this.classList.remove('error');
        this.removeAttribute('aria-invalid');
      }
    });
  });

  // Appointment Request Form
  const appointmentForm = document.getElementById('appointmentForm');
  const appointmentFeedback = document.getElementById('appointmentFeedback');

  if (appointmentForm && appointmentFeedback) {
    appointmentForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(appointmentForm)) return;

      const name = (document.getElementById('patientName')?.value || '').trim();
      const phone = (document.getElementById('patientPhone')?.value || '').trim();
      const email = (document.getElementById('patientEmail')?.value || '').trim();
      const doctorText = doctorSelect ? doctorSelect.options[doctorSelect.selectedIndex]?.text || '' : '';
      const date = (document.getElementById('appointmentDate')?.value || '').trim();
      const slotEl = document.getElementById('appointmentSlot');
      const slotText = slotEl ? slotEl.options[slotEl.selectedIndex]?.text || '' : '';
      const reason = (document.getElementById('appointmentReason')?.value || '').trim();

      const summaryLines = [
        'Hello New Venus Clinic, I would like to request an appointment:',
        'Name: ' + name,
        'Phone: ' + phone,
        email ? 'Email: ' + email : '',
        doctorText ? 'Doctor: ' + doctorText : '',
        date ? 'Preferred Date: ' + date : '',
        slotText ? 'Preferred Time: ' + slotText : '',
        reason ? 'Reason / Notes: ' + reason : '',
      ].filter(Boolean);

      const messageText = summaryLines.join('\n');
      const waLink = 'https://wa.me/918148070207?text=' + encodeURIComponent(messageText);
      const mailLink =
        'mailto:newvenusclinic2021@gmail.com?subject=' +
        encodeURIComponent('Appointment Request — ' + name) +
        '&body=' +
        encodeURIComponent(messageText);

      const waBtn = document.getElementById('appointmentWaBtn');
      const mailBtn = document.getElementById('appointmentMailBtn');
      const summaryEl = document.getElementById('appointmentSummary');

      if (waBtn) waBtn.href = waLink;
      if (mailBtn) mailBtn.href = mailLink;
      if (summaryEl) {
        summaryEl.textContent =
          name +
          (doctorText ? ' • ' + doctorText : '') +
          (date ? ' • ' + date : '') +
          (slotText ? ' (' + slotText + ')' : '');
      }

      appointmentFeedback.classList.add('is-visible');
      appointmentFeedback.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  }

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

      const fullText = summaryLines.join('\n');
      const waBtn = document.getElementById('contactWaBtn');
      const mailBtn = document.getElementById('contactMailBtn');

      if (waBtn) waBtn.href = 'https://wa.me/918148070207?text=' + encodeURIComponent(fullText);
      if (mailBtn) {
        mailBtn.href =
          'mailto:newvenusclinic2021@gmail.com?subject=' +
          encodeURIComponent(subjectText + ' — ' + name) +
          '&body=' +
          encodeURIComponent(fullText);
      }

      contactFeedback.classList.add('is-visible');
      contactFeedback.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  }

  // =========================================================================
  // 8. STAT COUNTER ANIMATION
  // =========================================================================
  const counters = document.querySelectorAll('.hero__stat-value');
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
})();
