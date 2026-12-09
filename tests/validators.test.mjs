import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidIndianPhone, validateField } from '../src/js/form-validators.js';
import { CLINIC_CONFIG } from '../src/data/site-config.js';
import { SEO_META } from '../src/data/seo-meta.js';
import { buildStructuredDataJson } from '../src/data/schema-builder.js';

test('isValidIndianPhone accepts standard 10-digit Indian mobile formats', () => {
  const validCases = [
    '9876543210',
    '+91 98765 43210',
    '+91-77083-17826',
    '918148070207',
    '07010315857',
    '(+91) 63800 12345',
  ];
  for (const num of validCases) {
    assert.equal(isValidIndianPhone(num), true, `Expected valid: ${num}`);
  }
});

test('isValidIndianPhone rejects invalid numbers and injection inputs', () => {
  const invalidCases = [
    '',
    '12345',
    '5123456789',
    '987654321',
    '98765432101',
    '+91 1234567890',
    'abcdefghij',
    '98765<script>',
  ];
  for (const num of invalidCases) {
    assert.equal(isValidIndianPhone(num), false, `Expected invalid: ${num}`);
  }
});

test('validateField enforces required, email, tel, and unchecked DPDP consent rules', () => {
  assert.notEqual(validateField({ type: 'checkbox', checked: false }), '');
  assert.equal(validateField({ type: 'checkbox', checked: true }), '');
  assert.notEqual(validateField({ type: 'text', value: '   ' }), '');
  assert.equal(validateField({ type: 'text', value: 'Arun Kumar' }), '');
  assert.notEqual(validateField({ type: 'email', value: 'not-an-email' }), '');
  assert.equal(validateField({ type: 'email', value: 'patient@example.com' }), '');
  assert.notEqual(validateField({ type: 'tel', value: '12345' }), '');
  assert.equal(validateField({ type: 'tel', value: '+91 98765 43210' }), '');
});

test('CLINIC_CONFIG configures footer social links while JSON-LD sameAs keeps profile URLs only', () => {
  assert.equal(CLINIC_CONFIG.social.facebook, 'https://www.facebook.com/');
  assert.equal(CLINIC_CONFIG.social.twitter, 'https://twitter.com/');
  assert.ok(CLINIC_CONFIG.social.youtube.includes('@newvenusclinic'));
  assert.ok(CLINIC_CONFIG.whatsapp.href.startsWith('https://wa.me/91'));

  const schema = JSON.parse(buildStructuredDataJson('index.html', SEO_META['index.html']));
  const sameAs = schema['@graph'][0].sameAs;
  assert.equal(sameAs.includes('https://www.facebook.com/'), false);
  assert.equal(sameAs.includes('https://twitter.com/'), false);
  assert.ok(sameAs.includes(CLINIC_CONFIG.social.youtube));
});

test('SEO_META and JSON-LD schema satisfy bounds and syntax for all routes', () => {
  for (const [file, meta] of Object.entries(SEO_META)) {
    assert.ok(meta.title.length >= 50 && meta.title.length <= 60, `${file} title length`);
    assert.ok(meta.description.length >= 140 && meta.description.length <= 160, `${file} desc len`);
    if (!meta.noindex) {
      const parsed = JSON.parse(buildStructuredDataJson(file, meta));
      assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 1);
    }
  }
});
