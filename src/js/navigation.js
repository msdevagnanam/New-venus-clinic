import { CLINIC_CONFIG } from '../data/site-config.js';
import { getLenis } from './smooth-scroll.js';

let lockedScrollY = 0;

function setBodyScrollLock(locked) {
  const isLocked = document.body.classList.contains('is-scroll-locked');
  if (locked && !isLocked) {
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add('nav-open');
    document.body.classList.add('is-scroll-locked');
    document.body.style.top = '-' + lockedScrollY + 'px';
  } else if (!locked && isLocked) {
    document.documentElement.classList.remove('nav-open');
    document.body.classList.remove('is-scroll-locked');
    document.body.style.top = '';
    window.scrollTo({ top: lockedScrollY, behavior: 'auto' });
  }
}

function createDrawerHeader(closeCallback) {
  const drawerHeader = document.createElement('div');
  drawerHeader.className = 'mobile-nav__header';
  drawerHeader.innerHTML =
    '<a href="index.html" class="mobile-nav__brand" aria-label="' +
    CLINIC_CONFIG.brandName +
    ' Home">' +
    '<picture><source type="image/webp" srcset="assets/icons/logo.webp">' +
    '<img src="' +
    CLINIC_CONFIG.logoPath +
    '" alt="' +
    CLINIC_CONFIG.brandName +
    '" width="140" height="37" decoding="async"></picture>' +
    '</a>' +
    '<button type="button" class="mobile-nav__close" aria-label="Close navigation menu">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20" aria-hidden="true">' +
    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' +
    '</svg></button>';
  drawerHeader.querySelector('.mobile-nav__close').addEventListener('click', closeCallback);
  return drawerHeader;
}

function createDrawerQuickInfo() {
  const quickInfo = document.createElement('div');
  quickInfo.className = 'mobile-nav__quick-info';
  const primaryPhone = CLINIC_CONFIG.phones[0];
  quickInfo.innerHTML =
    '<div class="mobile-nav__info-row"><span>OPD Hours</span><strong>' +
    CLINIC_CONFIG.opdHours.summary +
    '</strong></div>' +
    '<div class="mobile-nav__info-links">' +
    '<a href="' +
    primaryPhone.href +
    '">Call ' +
    primaryPhone.display +
    '</a>' +
    '<a href="' +
    CLINIC_CONFIG.whatsapp.href +
    '" target="_blank" rel="noopener noreferrer">WhatsApp Desk</a>' +
    '</div>';
  return quickInfo;
}

function setupMobileDrawer() {
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (!menuToggle || !mobileNav) return;

  mobileNav.setAttribute('data-lenis-prevent', '');
  mobileNav.inert = true;

  const mobileAccordion = mobileNav.querySelector('.mobile-nav__accordion');
  const mobileSubToggle = mobileNav.querySelector('.mobile-nav__sub-toggle');
  const mobileSubPanel = mobileNav.querySelector('.mobile-nav__sub');

  const setSubmenuOpen = (open) => {
    if (!mobileAccordion || !mobileSubToggle || !mobileSubPanel) return;
    mobileAccordion.classList.toggle('open', open);
    mobileSubToggle.setAttribute('aria-expanded', String(open));
    mobileSubPanel.inert = !open;
  };

  if (mobileAccordion && mobileSubToggle && mobileSubPanel) {
    setSubmenuOpen(false);
    mobileSubToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setSubmenuOpen(!mobileAccordion.classList.contains('open'));
    });
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-nav-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  mobileNav.parentNode.insertBefore(backdrop, mobileNav);

  const closeMobileNav = () => {
    const lenis = getLenis();
    mobileNav.classList.remove('open');
    mobileNav.inert = true;
    backdrop.classList.remove('open');
    setSubmenuOpen(false);
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    setBodyScrollLock(false);
    if (lenis) lenis.start();
  };

  backdrop.addEventListener('click', closeMobileNav);

  if (!mobileNav.querySelector('.mobile-nav__header')) {
    const closeAndFocus = () => {
      closeMobileNav();
      menuToggle.focus();
    };
    mobileNav.insertBefore(createDrawerHeader(closeAndFocus), mobileNav.firstChild);
  }

  const drawerCta = mobileNav.querySelector('.mobile-nav__cta');
  if (drawerCta && !mobileNav.querySelector('.mobile-nav__quick-info')) {
    mobileNav.insertBefore(createDrawerQuickInfo(), drawerCta);
  }

  menuToggle.addEventListener('click', () => {
    const lenis = getLenis();
    const isOpen = mobileNav.classList.toggle('open');
    backdrop.classList.toggle('open', isOpen);
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileNav.inert = !isOpen;
    setBodyScrollLock(isOpen);
    if (lenis) {
      if (isOpen) lenis.stop();
      else lenis.start();
    }
  });

  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileNav));
  document.addEventListener('click', (e) => {
    if (
      mobileNav.classList.contains('open') &&
      !mobileNav.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      closeMobileNav();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      closeMobileNav();
      menuToggle.focus();
    }
  });
}

function setupDesktopDropdown() {
  const dropdown = document.querySelector('.nav-dropdown');
  const caret = document.querySelector('.nav-dropdown__caret');
  if (!dropdown || !caret) return;

  const setOpen = (open) => {
    dropdown.classList.toggle('open', open);
    caret.setAttribute('aria-expanded', String(open));
  };

  caret.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(!dropdown.classList.contains('open'));
  });
  dropdown.addEventListener('focusout', (e) => {
    if (!dropdown.contains(e.relatedTarget)) setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dropdown.classList.contains('open')) {
      setOpen(false);
      caret.focus();
    }
  });
}

function highlightActiveNavLinks() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const doctorPages = new Set(CLINIC_CONFIG.doctorProfilePages);
  const effectivePage = doctorPages.has(currentPage)
    ? 'doctors.html'
    : currentPage === 'article.html'
      ? 'articles.html'
      : currentPage;

  document.querySelectorAll('.header__nav-link, .mobile-nav__link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0] || 'index.html';
    if (href === effectivePage) {
      link.classList.add('active');
      if (link.classList.contains('mobile-nav__link')) {
        link.setAttribute('aria-current', 'page');
      }
    } else if (!link.getAttribute('href')?.startsWith('#')) {
      link.classList.remove('active');
    }
  });
}

export function initNavigation() {
  setupMobileDrawer();
  setupDesktopDropdown();
  highlightActiveNavLinks();
}
