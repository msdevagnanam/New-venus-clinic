# New Venus Clinic — Cardiology & Multispecialty Website

Official revamp website for **New Venus Clinic** (Selaiyur, Chennai), built as a modular static website compiled into optimized, WCAG-accessible HTML, CSS, WebP media, and JavaScript.

## Project Purpose

Provide patients with clear specialty care information, verified doctor profiles (`Dr. C.R. Madhu Prabhu Doss`, `Dr. Shanmuga Ashok`, `Dr. Madhavan`, `Dr. P. Vadhana`), preventive Master Health Check-Up package details, press coverage & heart-health articles, legal/DPDP disclosures, and appointment/inquiry workflows.

## Tech Stack

- **Markup & Styles:** HTML5 partial templates (`src/pages/`, `src/partials/`), semantic JSON-LD schemas, modular CSS3 (`src/css/`, WCAG 2.2 AA contrast tokens, `@media print`)
- **Client JavaScript:** Modular ES2020 vanilla JS (`src/js/`) + Lenis smooth scroll (`js/lenis.min.js`), consent-gated GTM/GA4 analytics, and Indian `+91` phone + DPDP form validation
- **Media & Icons:** WebP + responsive `hero-banner-960w.webp`, JPG fallbacks, branded `1200×630` OG image, SVG/ICO/180/192/512 favicons, and `site.webmanifest`
- **Build & QA Tooling:** Node.js `>=20`, `esbuild`, `sharp`, `eslint` (`v9`), `prettier`, `html-validate`, `node:test`

## Directory Structure

```text
New-venus-clinic/
├── src/
│   ├── data/                    # Clinic config, page registry, SEO/schema builders, article stores
│   ├── partials/                # Single-source header, mobile nav, cookie banner, footer, head assets
│   ├── pages/                   # 17 modular page templates (13 clinic + 3 legal templates + 404)
│   ├── css/                     # 29 modular CSS files compiled to css/styles.min.css
│   └── js/                      # Focused ES modules (<300 lines) bundled to js/main.min.js
├── scripts/
│   ├── build.mjs                # Compiles src/, sitemap.xml, WebP <picture> tags, minified assets & dist/
│   ├── dev-server.mjs           # Local HTTP server (http://127.0.0.1:8080)
│   └── verify-build.mjs         # Audits SEO bounds, JSON-LD, DPDP forms, links/anchors & security headers
├── tests/                       # Node unit tests for Indian +91 phone, form validation & schema checks
├── assets/                      # Optimized .webp + fallback photos, OG preview & brand icon suite
├── *.html                       # Compiled static pages (17 root HTML routes)
├── _headers / _redirects        # Security headers (HSTS/CSP/cache) & 301 redirect rules (Netlify/CF)
├── .htaccess / vercel.json      # Apache cPanel & Vercel HTTPS/www/301 redirect and header configs
├── robots.txt / sitemap.xml     # Search engine indexing directives & auto-generated XML sitemap
└── package.json                 # Dependencies, engines & verification scripts
```

## Installation

Ensure Node.js (`>=20`, see `.nvmrc`) and npm (`>=10`) are installed:

```powershell
npm ci
```

## Local Development

```powershell
# Compile modular source into static HTML, minified CSS/JS & sitemap.xml
npm run build

# Start local HTTP server at http://127.0.0.1:8080/
npm run dev
```

## Build, Lint, Tests & QA Checks

```powershell
npm run lint          # Run ESLint across src/, scripts/ & tests/
npm run format        # Format source, scripts & tests with Prettier
npm run format:check  # Verify formatting without writing
npm test              # Run unit tests (tests/*.test.mjs)
npm run html:check    # Validate compiled *.html with html-validate
npm run build:dist    # Build root assets + deployable dist/ folder (gitignored)
npm run check         # Full verification: lint + format + tests + html-validate + static audit
```

## Environment Variables & Production Handover Notes

Copy `.env.example` to `.env` for local environment configuration (never commit `.env`):

| Key / Config                    | Where Set                                                 | Action Before Go-Live                                                       |
| ------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| `SITE_URL`                      | `src/data/site-config.js` / `.env`                        | Confirm final HTTPS domain (`https://newvenusclinic.com`)                   |
| `GTM_ID` / `GA4_MEASUREMENT_ID` | `src/data/site-config.js`                                 | Add client-owned GTM/GA4 IDs (consent-gated via Cookie Banner)              |
| `FORM_ENDPOINT`                 | `src/data/site-config.js`                                 | Wire form service/SMTP endpoint if direct server inbox delivery is required |
| Legal Text & Social URLs        | `privacy-policy.html`, `terms.html`, `cookie-policy.html` | Obtain client written approval on legal wording & optional Facebook/X links |

## Project Ownership

- **Client:** New Venus Clinic, 200 Sri Subiksham Flats, Chitlapakkam Main Road, Ganesh Nagar, Selaiyur, Chennai — 600 073 (`+91 77083 17826`, `newvenusclinic2021@gmail.com`)
- **Engineering Maintainer:** TechieNutpam Web Development Team
