import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { CLINIC_CONFIG } from '../src/data/site-config.js';
import { PAGES_CONFIG } from '../src/data/pages-config.js';
import { SEO_META } from '../src/data/seo-meta.js';
import { buildStructuredDataJson } from '../src/data/schema-builder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const SOCIAL_META = [
  {
    key: 'facebook',
    label: 'Facebook',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  },
  {
    key: 'twitter',
    label: 'Twitter',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a2.99 2.99 0 0 0-2.104-2.118C19.538 3.57 12 3.57 12 3.57s-7.538 0-9.394.498A2.99 2.99 0 0 0 .502 6.186C0 8.055 0 12 0 12s0 3.945.502 5.814a2.99 2.99 0 0 0 2.104 2.118c1.856.498 9.394.498 9.394.498s7.538 0 9.394-.498a2.99 2.99 0 0 0 2.104-2.118C24 15.945 24 12 24 12s0-3.945-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  },
];

function escapeAttr(val) {
  return String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeText(val) {
  return String(val).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderSeoHead(file) {
  const meta = SEO_META[file];
  if (!meta) {
    throw new Error(`Missing SEO_META entry for ${file}`);
  }
  const canonicalUrl = meta.canonicalPath ? `${CLINIC_CONFIG.siteUrl}${meta.canonicalPath}` : '';
  const robots = meta.noindex ? 'noindex, follow' : 'index, follow';
  const schemaJson = buildStructuredDataJson(file, meta);

  const lines = [
    `  <title>${escapeText(meta.title)}</title>`,
    `  <meta name="description" content="${escapeAttr(meta.description)}" />`,
    `  <meta name="robots" content="${robots}" />`,
  ];
  if (canonicalUrl) {
    lines.push(`  <link rel="canonical" href="${canonicalUrl}" />`);
    lines.push(`  <meta property="og:url" content="${canonicalUrl}" />`);
  }
  lines.push(
    `  <meta property="og:site_name" content="${escapeAttr(CLINIC_CONFIG.brandName)}" />`,
    `  <meta property="og:locale" content="en_IN" />`,
    `  <meta property="og:type" content="${meta.ogType || 'website'}" />`,
    `  <meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `  <meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `  <meta property="og:image" content="${CLINIC_CONFIG.ogImage}" />`,
    `  <meta property="og:image:width" content="1200" />`,
    `  <meta property="og:image:height" content="630" />`,
    `  <meta property="og:image:alt" content="${escapeAttr(CLINIC_CONFIG.ogImageAlt)}" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `  <meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `  <meta name="twitter:image" content="${CLINIC_CONFIG.ogImage}" />`,
    `  <meta name="twitter:image:alt" content="${escapeAttr(CLINIC_CONFIG.ogImageAlt)}" />`
  );
  if (schemaJson) {
    lines.push(`  <script type="application/ld+json">${schemaJson}</script>`);
  }
  return lines.join('\n');
}

function enhanceMainMedia(html, file) {
  return html.replace(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i, (_, open, body, close) => {
    const upgraded = body.replace(/<img\b([^>]*)>/gi, (imgTag, attrs) => {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      if (!srcMatch) return imgTag;
      const src = srcMatch[1];
      const isHomeHero = file === 'index.html' && src === 'assets/images/hero-banner.jpg';
      const isArticleHero = file === 'article.html' && /\bid=["']articleReaderImg["']/i.test(attrs);
      let nextAttrs = attrs.replace(/\s*\/\s*$/, '');

      if (!isHomeHero && !isArticleHero && !/\bloading=/i.test(nextAttrs)) {
        nextAttrs += ' loading="lazy"';
      }
      if (!/\bdecoding=/i.test(nextAttrs)) {
        nextAttrs += ' decoding="async"';
      }
      const nextImg = `<img${nextAttrs}>`.replace(/\s+\/>/g, ' />');

      if (!/^assets\/images\/.+\.(jpe?g|png)$/i.test(src)) {
        return nextImg;
      }

      const webpPath = src.replace(/\.(jpe?g|png)$/i, '.webp');
      if (!fs.existsSync(path.join(ROOT, webpPath))) {
        return nextImg;
      }

      if (isHomeHero) {
        return `<picture><source type="image/webp" srcset="assets/images/hero-banner-960w.webp 960w, assets/images/hero-banner.webp 1672w" sizes="(max-width: 900px) 100vw, 60vw" />${nextImg}</picture>`;
      }
      return `<picture><source type="image/webp" srcset="${webpPath}" />${nextImg}</picture>`;
    });
    return open + upgraded + close;
  });
}

function renderSocialLinks() {
  return SOCIAL_META.filter(({ key }) => Boolean(CLINIC_CONFIG.social[key]))
    .map(
      ({ key, label, svg }) =>
        `            <a href="${CLINIC_CONFIG.social[key]}" target="_blank" rel="noopener noreferrer" class="footer__social-link" aria-label="${CLINIC_CONFIG.brandName} on ${label}" title="${label}">\n              ${svg}\n            </a>`
    )
    .join('\n');
}

function readPartial(name) {
  return fs.readFileSync(path.join(SRC, 'partials', name), 'utf8');
}

function replaceTokens(template, tokens) {
  let out = template;
  for (const [key, value] of Object.entries(tokens)) {
    out = out.replaceAll(`{{${key}}}`, String(value));
  }
  return out;
}

function buildPageTokens(pageCfg) {
  const navKeys = ['home', 'about', 'doctors', 'services', 'packages', 'articles', 'contact'];
  const heroPreload =
    pageCfg.file === 'index.html'
      ? '  <link rel="preload" as="image" href="assets/images/hero-banner.webp" imagesrcset="assets/images/hero-banner-960w.webp 960w, assets/images/hero-banner.webp 1672w" imagesizes="(max-width: 900px) 100vw, 60vw" fetchpriority="high" />\n'
      : '';

  const tokens = {
    BRAND_NAME: CLINIC_CONFIG.brandName,
    LOGO_PATH: CLINIC_CONFIG.logoPath,
    PHONE_PRIMARY_DISPLAY: CLINIC_CONFIG.phones[0].display,
    PHONE_PRIMARY_HREF: CLINIC_CONFIG.phones[0].href,
    PHONE_SECONDARY_DISPLAY: CLINIC_CONFIG.phones[1].display,
    PHONE_SECONDARY_HREF: CLINIC_CONFIG.phones[1].href,
    EMAIL_ADDRESS: CLINIC_CONFIG.email.address,
    EMAIL_HREF: CLINIC_CONFIG.email.href,
    WHATSAPP_DISPLAY: CLINIC_CONFIG.whatsapp.display,
    WHATSAPP_HREF: CLINIC_CONFIG.whatsapp.href,
    OPD_HOURS_SUMMARY: escapeText(CLINIC_CONFIG.opdHours.summary),
    OPD_HOURS_DETAILED: escapeText(CLINIC_CONFIG.opdHours.detailed),
    SOCIAL_LINKS_HTML: renderSocialLinks(),
    BOOK_HREF: pageCfg.bookHref,
    COPYRIGHT_YEAR: String(new Date().getFullYear()),
    SEO_HEAD: renderSeoHead(pageCfg.file),
    PRELOAD_HEAD: heroPreload,
    EXTRA_SCRIPTS: pageCfg.extraScripts
      .map((src) => `  <script defer src="${src}"></script>\n`)
      .join(''),
  };

  for (const key of navKeys) {
    tokens[`ACTIVE_${key.toUpperCase()}`] = pageCfg.activeNav === key ? ' active' : '';
  }
  return tokens;
}

async function compileCss() {
  const cssDir = path.join(SRC, 'css');
  const files = fs
    .readdirSync(cssDir)
    .filter((f) => f.endsWith('.css'))
    .sort();
  const combined =
    files.map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8').trimEnd()).join('\n\n') + '\n';
  fs.writeFileSync(path.join(ROOT, 'css', 'styles.css'), combined, 'utf8');

  await esbuild.build({
    stdin: { contents: combined, resolveDir: path.join(ROOT, 'css'), loader: 'css' },
    bundle: false,
    minify: true,
    outfile: path.join(ROOT, 'css', 'styles.min.css'),
  });
  return files.length;
}

async function compileJs() {
  await esbuild.build({
    entryPoints: [path.join(SRC, 'js', 'main.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    outfile: path.join(ROOT, 'js', 'main.js'),
    minify: false,
  });

  await esbuild.build({
    entryPoints: [path.join(SRC, 'js', 'main.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    outfile: path.join(ROOT, 'js', 'main.min.js'),
    minify: true,
  });

  await esbuild.build({
    entryPoints: [path.join(SRC, 'data', 'articles-data.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    outfile: path.join(ROOT, 'js', 'articles-data.js'),
    minify: false,
  });

  await esbuild.build({
    entryPoints: [path.join(SRC, 'data', 'articles-data.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    outfile: path.join(ROOT, 'js', 'articles-data.min.js'),
    minify: true,
  });
}

function compileHtmlPages() {
  const headAssetsTpl = readPartial('head-assets.html').trimEnd();
  const headerTpl = readPartial('header.html').trimEnd();
  const mobileNavTpl = readPartial('mobile-nav.html').trimEnd();
  const cookieBannerTpl = readPartial('cookie-banner.html').trimEnd();
  const footerTpl = readPartial('footer.html').trimEnd();

  for (const pageCfg of PAGES_CONFIG) {
    const tokens = buildPageTokens(pageCfg);
    const pageSrc = fs.readFileSync(path.join(SRC, 'pages', pageCfg.file), 'utf8');
    const renderedRaw = replaceTokens(pageSrc, {
      ...tokens,
      HEAD_ASSETS: replaceTokens(headAssetsTpl, tokens),
      HEADER: replaceTokens(headerTpl, tokens),
      MOBILE_NAV: replaceTokens(mobileNavTpl, tokens),
      FOOTER: replaceTokens(footerTpl, {
        ...tokens,
        COOKIE_BANNER: cookieBannerTpl,
      }),
    });
    const rendered = enhanceMainMedia(renderedRaw, pageCfg.file);
    fs.writeFileSync(path.join(ROOT, pageCfg.file), rendered, 'utf8');
  }
  return PAGES_CONFIG.length;
}

function generateSitemapXml() {
  const lastmod = new Date().toISOString().split('T')[0];
  const entries = PAGES_CONFIG.map(({ file }) => SEO_META[file])
    .filter((m) => m && !m.noindex && m.canonicalPath)
    .map(
      (m) =>
        `  <url>\n    <loc>${CLINIC_CONFIG.siteUrl}${m.canonicalPath}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${m.changefreq || 'monthly'}</changefreq>\n    <priority>${m.priority || '0.5'}</priority>\n  </url>`
    );

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.join('\n') +
    `\n</urlset>\n`;

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  return entries.length;
}

function copyStaticDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  const skipTopLevel = new Set([
    'node_modules',
    'src',
    'scripts',
    'tests',
    'dist',
    '.git',
    'css',
    'js',
  ]);
  const rootStaticFiles = new Set([
    'favicon.ico',
    'favicon.svg',
    'apple-touch-icon.png',
    'site.webmanifest',
    'robots.txt',
    'sitemap.xml',
    '_headers',
    '_redirects',
    '.htaccess',
    'vercel.json',
  ]);

  for (const entry of fs.readdirSync(ROOT)) {
    if (skipTopLevel.has(entry) || entry.startsWith('.eslint') || entry.startsWith('.prettier')) {
      continue;
    }
    const full = path.join(ROOT, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      fs.cpSync(full, path.join(DIST, entry), { recursive: true });
    } else if (entry.endsWith('.html') || rootStaticFiles.has(entry)) {
      fs.copyFileSync(full, path.join(DIST, entry));
    }
  }
  fs.cpSync(path.join(ROOT, 'css'), path.join(DIST, 'css'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'js'), path.join(DIST, 'js'), { recursive: true });
}

async function runBuild() {
  const cssCount = await compileCss();
  await compileJs();
  const pageCount = compileHtmlPages();
  const sitemapCount = generateSitemapXml();
  if (process.argv.includes('--dist')) {
    copyStaticDist();
  }
  console.log(
    `Built ${pageCount} HTML pages, ${sitemapCount} sitemap URLs, ${cssCount} CSS modules, and minified CSS/JS cleanly.`
  );
}

runBuild().catch((err) => {
  console.error(err);
  process.exit(1);
});
