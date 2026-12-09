import { CLINIC_CONFIG } from '../data/site-config.js';
import { syncScrollLayout } from './smooth-scroll.js';
import { refreshScrollReveals } from './animations.js';

function initArticleFilter() {
  const buttons = document.querySelectorAll('[data-article-filter]');
  const grid = document.getElementById('articlesCatalogGrid');
  const countLabel = document.getElementById('articlesCountLabel');
  if (!buttons.length || !grid) return;

  const cards = Array.from(grid.querySelectorAll('.article-card'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-article-filter') || 'all';
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));

      let visibleCount = 0;
      cards.forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(/\s+/);
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden-filter', !show);
        if (show) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent =
          'Showing ' + visibleCount + (visibleCount === 1 ? ' article' : ' articles');
      }
      refreshScrollReveals();
      syncScrollLayout();
    });
  });
}

function setLangAttr(el, lang) {
  if (!el) return;
  if (lang && lang !== 'en') el.setAttribute('lang', lang);
  else el.removeAttribute('lang');
}

function updateMetaContent(selector, value) {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute('content', value);
}

function renderArticleHeaderMeta(art) {
  const fullTitle = art.title + ' | ' + CLINIC_CONFIG.brandName;
  document.title = fullTitle;
  updateMetaContent('meta[name="description"]', art.excerpt);
  updateMetaContent('meta[property="og:title"]', fullTitle);
  updateMetaContent('meta[property="og:description"]', art.excerpt);
  updateMetaContent('meta[name="twitter:title"]', fullTitle);
  updateMetaContent('meta[name="twitter:description"]', art.excerpt);

  const canonicalUrl = CLINIC_CONFIG.siteUrl + '/article.html?slug=' + encodeURIComponent(art.slug);
  updateMetaContent('meta[property="og:url"]', canonicalUrl);
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  setText('articleBreadcrumbTag', art.tag);
  setText('articleBannerTitle', art.title);
  setLangAttr(document.getElementById('articleBannerTitle'), art.lang);
  setText('articleBannerSub', art.excerpt);
  setText('articleReaderTag', art.badge || art.tag);
  setText('articleReaderDate', art.date);
  setText('articleReaderReadTime', art.readTime);

  const sourceEl = document.getElementById('articleReaderSource');
  if (sourceEl) sourceEl.innerHTML = art.source;
}

function renderArticleHero(art) {
  const heroWrapEl = document.getElementById('articleHeroWrap');
  if (!heroWrapEl) return;
  heroWrapEl.innerHTML = '';

  if (art.image) {
    const pic = document.createElement('picture');
    const src = document.createElement('source');
    src.type = 'image/webp';
    src.srcset = art.image.replace(/\.(jpe?g|png)$/i, '.webp');
    const img = document.createElement('img');
    img.src = art.image;
    img.alt = art.imageAlt || art.title;
    img.decoding = 'async';
    pic.appendChild(src);
    pic.appendChild(img);
    heroWrapEl.appendChild(pic);
    if (art.imageCaption) {
      const cap = document.createElement('figcaption');
      cap.className = 'article-reader__hero-caption';
      cap.innerHTML = art.imageCaption;
      heroWrapEl.appendChild(cap);
    }
    return;
  }

  const cover = document.createElement('div');
  const themeClass =
    art.coverTheme === 'navy'
      ? ' article-card__cover--navy'
      : art.coverTheme === 'teal'
        ? ' article-card__cover--teal'
        : '';
  cover.className = 'article-card__cover u-article-cover-hero' + themeClass;

  const kicker = document.createElement('span');
  kicker.className = 'article-card__cover-kicker';
  kicker.textContent = art.coverKicker || art.tag;

  const topic = document.createElement('span');
  topic.className = 'article-card__cover-topic u-article-cover-topic';
  topic.textContent = art.coverTopic || art.title;

  cover.appendChild(kicker);
  cover.appendChild(topic);
  heroWrapEl.appendChild(cover);
}

function renderArticleBodyAndTakeaways(art, readerBodyEl) {
  readerBodyEl.innerHTML = '';
  setLangAttr(readerBodyEl, art.lang);

  (art.paragraphs || []).forEach((paraText) => {
    const p = document.createElement('p');
    p.textContent = paraText;
    readerBodyEl.appendChild(p);
  });

  const takeawaysListEl = document.getElementById('articleTakeawaysList');
  if (!takeawaysListEl) return;

  takeawaysListEl.innerHTML = '';
  setLangAttr(takeawaysListEl, art.lang);

  (art.takeaways || []).forEach((point) => {
    const li = document.createElement('li');
    li.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    const span = document.createElement('span');
    span.textContent = point;
    li.appendChild(span);
    takeawaysListEl.appendChild(li);
  });
}

function renderAdjacentAndSidebar(articles, currentIdx, currentArt) {
  const adjacentWrap = document.getElementById('articleAdjacentLinks');
  if (adjacentWrap) {
    adjacentWrap.innerHTML = '';
    if (currentIdx > 0) {
      const prevLink = document.createElement('a');
      prevLink.href = 'article.html?slug=' + encodeURIComponent(articles[currentIdx - 1].slug);
      prevLink.className = 'btn btn--outline btn--sm';
      prevLink.textContent = '← Previous Article';
      adjacentWrap.appendChild(prevLink);
    }
    if (currentIdx < articles.length - 1) {
      const nextLink = document.createElement('a');
      nextLink.href = 'article.html?slug=' + encodeURIComponent(articles[currentIdx + 1].slug);
      nextLink.className = 'btn btn--primary btn--sm';
      nextLink.textContent = 'Next Article →';
      adjacentWrap.appendChild(nextLink);
    }
  }

  const sidebarListEl = document.getElementById('articleSidebarList');
  if (!sidebarListEl) return;
  sidebarListEl.innerHTML = '';
  articles.slice(0, 8).forEach((item) => {
    const link = document.createElement('a');
    link.href = 'article.html?slug=' + encodeURIComponent(item.slug);
    link.className = 'article-sidebar-post' + (item.slug === currentArt.slug ? ' is-current' : '');
    const dt = document.createElement('span');
    dt.className = 'article-sidebar-post__date';
    dt.textContent = item.date + ' • ' + item.tag;
    const tt = document.createElement('span');
    tt.className = 'article-sidebar-post__title';
    setLangAttr(tt, item.lang);
    tt.textContent = item.title;
    link.appendChild(dt);
    link.appendChild(tt);
    sidebarListEl.appendChild(link);
  });
}

function buildRelatedCard(rel) {
  const card = document.createElement('a');
  card.href = 'article.html?slug=' + encodeURIComponent(rel.slug);
  card.className = 'article-card';

  if (rel.image) {
    const media = document.createElement('div');
    media.className = 'article-card__image article-card__image--press';
    const pic = document.createElement('picture');
    const src = document.createElement('source');
    src.type = 'image/webp';
    src.srcset = rel.image.replace(/\.(jpe?g|png)$/i, '.webp');
    const img = document.createElement('img');
    img.src = rel.image;
    img.alt = rel.imageAlt || rel.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    pic.appendChild(src);
    pic.appendChild(img);
    media.appendChild(pic);
    card.appendChild(media);
  } else {
    const cover = document.createElement('div');
    const themeClass =
      rel.coverTheme === 'navy'
        ? ' article-card__cover--navy'
        : rel.coverTheme === 'teal'
          ? ' article-card__cover--teal'
          : '';
    cover.className = 'article-card__cover' + themeClass;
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
  setLangAttr(h3, rel.lang);
  h3.textContent = rel.title;

  const ex = document.createElement('p');
  ex.className = 'article-card__excerpt';
  setLangAttr(ex, rel.lang);
  ex.textContent = rel.excerpt;

  const rd = document.createElement('span');
  rd.className = 'article-card__read';
  rd.textContent = 'Read Full Article →';

  body.appendChild(meta);
  body.appendChild(h3);
  body.appendChild(ex);
  body.appendChild(rd);
  card.appendChild(body);
  return card;
}

function initArticleReader() {
  const readerTitleEl = document.getElementById('articleReaderTitle');
  const readerBodyEl = document.getElementById('articleReaderBody');
  const articles = window.VENUS_ARTICLES;
  if (!readerTitleEl || !readerBodyEl || !Array.isArray(articles) || !articles.length) return;

  const params = new URLSearchParams(window.location.search);
  const requestedSlug = params.get('slug') || articles[0].slug;
  const currentIdx = Math.max(
    0,
    articles.findIndex((item) => item.slug === requestedSlug)
  );
  const art = articles[currentIdx];

  renderArticleHeaderMeta(art);
  readerTitleEl.textContent = art.title;
  setLangAttr(readerTitleEl, art.lang);

  renderArticleHero(art);
  renderArticleBodyAndTakeaways(art, readerBodyEl);
  renderAdjacentAndSidebar(articles, currentIdx, art);

  const relatedGridEl = document.getElementById('relatedArticlesGrid');
  if (relatedGridEl) {
    relatedGridEl.innerHTML = '';
    articles
      .filter((item) => item.slug !== art.slug)
      .slice(0, 3)
      .forEach((rel) => relatedGridEl.appendChild(buildRelatedCard(rel)));
  }

  syncScrollLayout();
}

export function initArticles() {
  initArticleFilter();
  initArticleReader();
}
