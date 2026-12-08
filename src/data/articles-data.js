import { PRESS_ARTICLES } from './press-articles.js';
import { PATIENT_GUIDES } from './patient-guides.js';

const VENUS_ARTICLES = [...PRESS_ARTICLES, ...PATIENT_GUIDES];

if (typeof window !== 'undefined') {
  window.VENUS_ARTICLES = VENUS_ARTICLES;
}

export { VENUS_ARTICLES };
