import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES_CONFIG } from '../src/data/pages-config.js';
import { SEO_META } from '../src/data/seo-meta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function decodeEntities(str) {
  return str
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&#39;', "'");
}

function collectPageIds(htmlMap) {
  const idMap = new Map();
  for (const [file, html] of htmlMap.entries()) {
    const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/gi)].map((m) => m[1]));
    idMap.set(file, ids);
  }
  return idMap;
}

function verifyPageSeo(file, html, errors) {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const titleText = decodeEntities(titleMatch ? titleMatch[1].trim() : '');
  if (titleText.length < 50 || titleText.length > 60) {
    errors.push(`${file}: <title> length ${titleText.length} outside 50-60 chars`);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const descText = decodeEntities(descMatch ? descMatch[1].trim() : '');
  if (descText.length < 140 || descText.length > 160) {
    errors.push(`${file}: meta description length ${descText.length} outside 140-160 chars`);
  }

  const meta = SEO_META[file];
  if (meta?.noindex) {
    if (!/name=["']robots["']\s+content=["']noindex/i.test(html)) {
      errors.push(`${file}: expected noindex robots meta tag`);
    }
    return;
  }

  for (const tagCheck of [
    [/rel=["']canonical["']\s+href=["']https:\/\/newvenusclinic\.com\//i, 'canonical'],
    [/property=["']og:image["']/i, 'og:image'],
    [/property=["']og:url["']/i, 'og:url'],
    [/property=["']og:site_name["']/i, 'og:site_name'],
    [/name=["']twitter:card["']\s+content=["']summary_large_image["']/i, 'twitter:card'],
  ]) {
    if (!tagCheck[0].test(html)) {
      errors.push(`${file}: missing ${tagCheck[1]}`);
    }
  }

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!ldMatch) {
    errors.push(`${file}: missing JSON-LD structured data`);
  } else {
    try {
      JSON.parse(ldMatch[1]);
    } catch (err) {
      errors.push(`${file}: invalid JSON-LD (${err.message})`);
    }
  }
}

function verifyHeadingAndMediaPerformance(file, html, errors) {
  const hTags = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
  if (hTags.filter((h) => h === 1).length !== 1) {
    errors.push(`${file}: expected exact 1 <h1>, found ${hTags.filter((h) => h === 1).length}`);
  }
  for (let i = 1; i < hTags.length; i++) {
    if (hTags[i] > hTags[i - 1] + 1) {
      errors.push(`${file}: heading level skip H${hTags[i - 1]} -> H${hTags[i]}`);
      break;
    }
  }

  if (!/css\/styles\.min\.css/.test(html) || !/js\/main\.min\.js/.test(html)) {
    errors.push(`${file}: expected minified styles.min.css and main.min.js`);
  }
  if (file === 'index.html') {
    if (!/rel="preload"[^>]*hero-banner\.webp/.test(html)) {
      errors.push('index.html: missing hero-banner.webp preload');
    }
    const heroImg = html.match(/<img\b[^>]*hero-banner\.jpg[^>]*>/i)?.[0] || '';
    if (!heroImg || /loading="lazy"/i.test(heroImg)) {
      errors.push('index.html: hero image must be present and NOT lazy-loaded');
    }
  }
}

function verifyInternalLinksAndAnchors(file, html, idMap, errors) {
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)) {
    const raw = m[1];
    if (!raw || /^(https?:|tel:|mailto:)/i.test(raw)) continue;
    const [targetPath, hash] = raw.split('#');
    const cleanPath = (targetPath || '').split('?')[0];
    const destFile = cleanPath || file;
    if (cleanPath && !fs.existsSync(path.join(ROOT, cleanPath))) {
      errors.push(`${file}: broken internal link target ${raw}`);
      continue;
    }
    if (hash && idMap.has(destFile) && !idMap.get(destFile).has(hash)) {
      errors.push(`${file}: broken fragment #${hash} on ${destFile}`);
    }
  }
}

function verifyGeneratedHtml() {
  const errors = [];
  const htmlMap = new Map();
  for (const { file } of PAGES_CONFIG) {
    htmlMap.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
  }
  const idMap = collectPageIds(htmlMap);

  for (const [file, html] of htmlMap.entries()) {
    if (/\{\{[A-Z0-9_]+\}\}/.test(html)) {
      errors.push(`${file}: unresolved template placeholder`);
    }
    if (/\sstyle=["']/.test(html)) {
      errors.push(`${file}: inline style attribute remaining`);
    }
    if (file === 'index.html' || file === 'appointments.html' || file === 'contact.html') {
      const forms = html.match(/<form\b[\s\S]*?<\/form>/gi) || [];
      forms.forEach((fm, idx) => {
        if (!/name=["']consent["']/i.test(fm)) {
          errors.push(`${file} Form #${idx + 1}: missing DPDP consent checkbox`);
        }
        if (/type=["']checkbox["'][^>]*\bchecked\b/i.test(fm)) {
          errors.push(`${file} Form #${idx + 1}: consent checkbox must not be pre-ticked`);
        }
        if (!/name=["']clinic_website_check["']/i.test(fm)) {
          errors.push(`${file} Form #${idx + 1}: missing spam honeypot field`);
        }
      });
    }
    if (/"sameAs":\[[^\]]*"https:\/\/(?:www\.)?(?:facebook|twitter)\.com\/"/.test(html)) {
      errors.push(`${file}: root social homepage must not appear in JSON-LD sameAs`);
    }
    if (!/privacy-policy\.html/.test(html) || !/cookieConsentBanner/.test(html)) {
      errors.push(`${file}: missing legal footer link or cookie consent banner`);
    }
    verifyPageSeo(file, html, errors);
    verifyHeadingAndMediaPerformance(file, html, errors);
    verifyInternalLinksAndAnchors(file, html, idMap, errors);

    for (const m of html.matchAll(/<(?:img|script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/gi)) {
      const target = m[1].split('?')[0].split('#')[0];
      if (!target || /^(https?:|data:|#|tel:|mailto:)/i.test(target)) continue;
      if (!fs.existsSync(path.join(ROOT, target))) {
        errors.push(`${file}: missing asset ${target}`);
      }
    }
  }
  return errors;
}

function verifySiteFilesAndCss() {
  const errors = [];
  const requiredFiles = [
    'css/styles.css',
    'css/styles.min.css',
    'js/main.js',
    'js/main.min.js',
    'js/articles-data.js',
    'js/articles-data.min.js',
    'favicon.ico',
    'favicon.svg',
    'apple-touch-icon.png',
    'site.webmanifest',
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png',
    'assets/icons/logo.png',
    'assets/icons/logo.webp',
    'assets/images/hero-banner.webp',
    'assets/images/hero-banner-960w.webp',
    'assets/images/og-new-venus-clinic.jpg',
    'robots.txt',
    'sitemap.xml',
    '_headers',
    '_redirects',
    '.htaccess',
    'vercel.json',
  ];
  for (const asset of requiredFiles) {
    if (!fs.existsSync(path.join(ROOT, asset))) {
      errors.push(`Missing required asset: ${asset}`);
    }
  }
  const headers = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  for (const h of [
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Content-Security-Policy',
  ]) {
    if (!headers.includes(h)) {
      errors.push(`_headers missing ${h}`);
    }
  }
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  if (/404\.html/.test(sitemap)) {
    errors.push('sitemap.xml must not include 404.html');
  }
  const css = fs.readFileSync(path.join(ROOT, 'css', 'styles.css'), 'utf8');
  if (/^@import\s/m.test(css)) {
    errors.push('css/styles.css must not contain render-blocking @import rules');
  }
  if (!/@media\s+print\b/.test(css)) {
    errors.push('css/styles.css missing @media print rules');
  }
  const openBraces = (css.match(/\{/g) || []).length;
  const closeBraces = (css.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push(`Unbalanced CSS braces: open=${openBraces}, close=${closeBraces}`);
  }
  return errors;
}

const allErrors = [...verifyGeneratedHtml(), ...verifySiteFilesAndCss()];
if (allErrors.length) {
  console.error('BUILD VERIFICATION FAILED:\n' + allErrors.map((e) => ` - ${e}`).join('\n'));
  process.exit(1);
}

console.log(
  `ALL PHASE 5 STATIC CHECKS PASSED (${PAGES_CONFIG.length} pages, 0 broken links/anchors, security headers, SEO/WebP/print)`
);
