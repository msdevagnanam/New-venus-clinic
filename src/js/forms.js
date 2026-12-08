import { CLINIC_CONFIG } from '../data/site-config.js';
import { trackEvent } from './analytics.js';
import {
  getHeaderHeight,
  getLenis,
  measureScrollMetrics,
  smoothScrollTo,
} from './smooth-scroll.js';
import {
  clearFieldError,
  isHoneypotTriggered,
  validateField,
  validateForm,
} from './form-validators.js';

const submissionTimestamps = new WeakMap();

function isRateLimited(form) {
  const lastAt = submissionTimestamps.get(form) || 0;
  return Date.now() - lastAt < (CLINIC_CONFIG.forms.rateLimitMs || 10000);
}

function setupBookingQueryPrefills() {
  const params = new URLSearchParams(window.location.search);
  const doctorSelect = document.getElementById('appointmentDoctor');
  const visitReason = document.getElementById('appointmentReason');
  const contactSubject = document.getElementById('contactSubject');
  const todayIso = new Date().toISOString().split('T')[0];

  ['appointmentDate', 'homeAppointmentDate'].forEach((dateId) => {
    const el = document.getElementById(dateId);
    if (el) el.setAttribute('min', todayIso);
  });

  if (doctorSelect && params.has('doctor')) {
    const docParam = params.get('doctor');
    Array.from(doctorSelect.options).forEach((opt) => {
      if (opt.value === docParam) doctorSelect.value = docParam;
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

  if (contactSubject && params.get('subject') === 'privacy') {
    contactSubject.value = 'Privacy / DPDP Request';
  }
}

function applyDispatchLinks(waBtn, mailBtn, subject, messageText) {
  if (waBtn) {
    waBtn.href = CLINIC_CONFIG.whatsapp.href + '?text=' + encodeURIComponent(messageText);
  }
  if (mailBtn) {
    mailBtn.href =
      CLINIC_CONFIG.email.href +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(messageText);
  }
}

function revealFeedbackPanel(feedback) {
  const lenis = getLenis();
  feedback.classList.add('is-visible');
  measureScrollMetrics();
  if (lenis) {
    if (lenis.isScrolling && lenis.dimensions) lenis.dimensions.resize();
    else lenis.resize();
  }
  const offset = -(getHeaderHeight() ? getHeaderHeight() + 28 : 110);
  smoothScrollTo(feedback, offset, 0.6);
}

async function transmitIfConfigured(form, payload, submitBtn) {
  const endpoint = form.getAttribute('action') || CLINIC_CONFIG.forms.endpoint;
  if (!endpoint) return { sentRemotely: false };

  submitBtn?.classList.add('is-submitting');
  if (submitBtn) submitBtn.disabled = true;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('HTTP_' + response.status);
    return { sentRemotely: true };
  } finally {
    submitBtn?.classList.remove('is-submitting');
    if (submitBtn) submitBtn.disabled = false;
  }
}

function bindAppointmentForm(config) {
  const form = document.getElementById(config.formId);
  const feedback = document.getElementById(config.feedbackId);
  if (!form || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isHoneypotTriggered(form) || !validateForm(form) || isRateLimited(form)) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const getVal = (id) => (id ? (document.getElementById(id)?.value || '').trim() : '');
    const getSelected = (id) => {
      const el = document.getElementById(id);
      return el ? el.options[el.selectedIndex]?.text || '' : '';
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
      'Hello ' + CLINIC_CONFIG.brandName + ', I would like to request an at-clinic appointment:',
      'Name: ' + name,
      'WhatsApp / Phone: ' + phone,
      age ? 'Age: ' + age + ' years' : '',
      email ? 'Email: ' + email : '',
      doctorText ? 'Doctor: ' + doctorText : '',
      date ? 'Preferred Date: ' + date : '',
      slotText ? 'Preferred Slot: ' + slotText : '',
      reason ? 'Reason / Notes: ' + reason : '',
    ].filter(Boolean);

    try {
      await transmitIfConfigured(
        form,
        { type: 'appointment', name, phone, email, age, doctorText, date, slotText, reason },
        submitBtn
      );
      submissionTimestamps.set(form, Date.now());
    } catch {
      // Preserve WhatsApp & email dispatch buttons if remote endpoint is unreachable
    }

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
    trackEvent('appointment_request', {
      form_id: config.formId,
      doctor: doctorText || 'unspecified',
    });
    revealFeedbackPanel(feedback);
  });
}

function setupContactForm() {
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');
  if (!contactForm || !contactFeedback) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (
      isHoneypotTriggered(contactForm) ||
      !validateForm(contactForm) ||
      isRateLimited(contactForm)
    ) {
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const name = (document.getElementById('contactName')?.value || '').trim();
    const phone = (document.getElementById('contactPhone')?.value || '').trim();
    const email = (document.getElementById('contactEmail')?.value || '').trim();
    const subjectEl = document.getElementById('contactSubject');
    const subjectText = subjectEl
      ? subjectEl.options[subjectEl.selectedIndex]?.text || 'General Inquiry'
      : 'General Inquiry';
    const message = (document.getElementById('contactMessage')?.value || '').trim();

    try {
      await transmitIfConfigured(
        contactForm,
        { type: 'contact', name, phone, email, subjectText, message },
        submitBtn
      );
      submissionTimestamps.set(contactForm, Date.now());
    } catch {
      // Fall back gracefully to direct WhatsApp/Email dispatch buttons
    }

    const lines = [
      'Hello ' + CLINIC_CONFIG.brandName + ' (' + subjectText + '):',
      'Name: ' + name,
      'Phone: ' + phone,
      email ? 'Email: ' + email : '',
      'Message: ' + message,
    ].filter(Boolean);

    applyDispatchLinks(
      document.getElementById('contactWaBtn'),
      document.getElementById('contactMailBtn'),
      subjectText + ' — ' + name,
      lines.join('\n')
    );
    trackEvent('contact_inquiry', { subject: subjectText });
    revealFeedbackPanel(contactFeedback);
  });
}

function setupNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  const status = document.getElementById('newsletterStatus');
  if (!form || !status) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isHoneypotTriggered(form)) return;
    if (!validateForm(form)) {
      status.textContent = 'Please provide a valid email address and accept the consent checkbox.';
      return;
    }
    if (isRateLimited(form)) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const emailVal = (document.getElementById('newsletterEmail')?.value || '').trim();
    try {
      await transmitIfConfigured(form, { type: 'newsletter', email: emailVal }, submitBtn);
      submissionTimestamps.set(form, Date.now());
    } catch {
      // Allow direct email confirmation link
    }

    const mailHref =
      CLINIC_CONFIG.email.href +
      '?subject=' +
      encodeURIComponent('Newsletter Subscription — ' + CLINIC_CONFIG.brandName) +
      '&body=' +
      encodeURIComponent(
        'Please add my email to the ' +
          CLINIC_CONFIG.brandName +
          ' monthly heart health newsletter: ' +
          emailVal
      );

    status.textContent = 'Thank you — ' + emailVal + ' is queued for our monthly updates. ';
    const confirmLink = document.createElement('a');
    confirmLink.href = mailHref;
    confirmLink.className = 'u-newsletter-link';
    confirmLink.textContent = 'Confirm via email desk';
    status.appendChild(confirmLink);
    trackEvent('newsletter_signup');
    form.reset();
  });
}

export function initForms() {
  setupBookingQueryPrefills();

  document.querySelectorAll('.form-input, .form-textarea, .form-select').forEach((input) => {
    input.addEventListener('input', () => {
      if (input.classList.contains('error') && !validateField(input)) {
        clearFieldError(input);
      }
    });
  });

  document.querySelectorAll('.form-consent input[type="checkbox"]').forEach((box) => {
    box.addEventListener('change', () => {
      if (box.checked) clearFieldError(box);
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

  setupContactForm();
  setupNewsletterForm();
}
