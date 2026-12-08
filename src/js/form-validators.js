export function isValidIndianPhone(raw) {
  const stripped = raw.replace(/[\s\-().]/g, '');
  if (!stripped) return false;
  let national = stripped;
  if (national.startsWith('+91')) national = national.slice(3);
  else if (national.startsWith('91') && national.length === 12) national = national.slice(2);
  else if (national.startsWith('0') && national.length === 11) national = national.slice(1);
  return /^[6-9]\d{9}$/.test(national);
}

function getFieldErrorContainer(field) {
  const host = field.closest('.form-consent, .form-group, .newsletter-band__form');
  if (!host) return null;
  const errId = (field.id || field.name || 'field') + '-error';
  let errEl = host.querySelector('#' + CSS.escape(errId));
  if (!errEl) {
    errEl = document.createElement('span');
    errEl.id = errId;
    errEl.className = 'form-field-error';
    errEl.setAttribute('role', 'alert');
    host.appendChild(errEl);
  }
  return errEl;
}

export function setFieldError(field, message) {
  field.classList.add('error');
  field.setAttribute('aria-invalid', 'true');
  const errEl = getFieldErrorContainer(field);
  if (errEl) {
    errEl.textContent = message;
    field.setAttribute('aria-describedby', errEl.id);
  }
}

export function clearFieldError(field) {
  field.classList.remove('error');
  field.removeAttribute('aria-invalid');
  const descId = field.getAttribute('aria-describedby');
  if (descId) {
    const errEl = document.getElementById(descId);
    if (errEl && errEl.classList.contains('form-field-error')) {
      errEl.remove();
    }
    field.removeAttribute('aria-describedby');
  }
}

export function validateField(field) {
  if (field.type === 'checkbox') {
    return field.checked ? '' : 'Please tick this consent checkbox to continue.';
  }
  const value = field.value.trim();
  if (!value) {
    return 'This field is required.';
  }
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'Please enter a valid email address (e.g. name@example.com).';
  }
  if (field.type === 'tel' && !isValidIndianPhone(value)) {
    return 'Enter a valid 10-digit Indian mobile number (with or without +91).';
  }
  return '';
}

export function isHoneypotTriggered(form) {
  const hp = form.querySelector('input[name="clinic_website_check"]');
  return Boolean(hp && hp.value.trim() !== '');
}

export function validateForm(form) {
  let isValid = true;
  let firstInvalid = null;

  form.querySelectorAll('[required]').forEach((field) => {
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
