import { prefersReducedMotion, syncScrollLayout } from './smooth-scroll.js';

function wrapFaqContent(details, summary) {
  const bodyEl = document.createElement('div');
  bodyEl.className = 'faq-item__body';
  const contentEl = document.createElement('div');
  contentEl.className = 'faq-item__content';

  Array.from(details.childNodes)
    .filter((node) => node !== summary)
    .forEach((node) => contentEl.appendChild(node));

  bodyEl.appendChild(contentEl);
  details.appendChild(bodyEl);

  const iconEl = document.createElement('span');
  iconEl.className = 'faq-item__icon';
  iconEl.setAttribute('aria-hidden', 'true');
  summary.appendChild(iconEl);

  details.classList.add('faq-animated');
  return bodyEl;
}

function initFaqItem(details) {
  const summary = details.querySelector(':scope > summary');
  if (!summary) return;

  const bodyEl = wrapFaqContent(details, summary);
  let animToken = 0;
  let fallbackTimer = null;

  if (details.open) {
    details.classList.add('is-open');
    bodyEl.style.height = '';
  } else {
    bodyEl.style.height = '0px';
  }

  const finishAnimation = (token, isOpenState) => {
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
  };

  bodyEl.addEventListener('transitionend', (e) => {
    if (e.target !== bodyEl || e.propertyName !== 'height') return;
    finishAnimation(animToken, details.classList.contains('is-open'));
  });

  summary.addEventListener('click', (e) => {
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
      fallbackTimer = setTimeout(() => finishAnimation(myToken, true), 430);
    } else {
      const startH = bodyEl.getBoundingClientRect().height;
      details.classList.add('is-closing');
      details.classList.remove('is-open');
      bodyEl.style.height = startH + 'px';
      void bodyEl.offsetHeight;
      bodyEl.style.height = '0px';
      fallbackTimer = setTimeout(() => finishAnimation(myToken, false), 430);
    }
  });
}

export function initFaqAccordions() {
  document.querySelectorAll('details.faq-item').forEach(initFaqItem);
}
