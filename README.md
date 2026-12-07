# New Venus Clinic — Healthcare Website

Static multi-page healthcare website built with **HTML5, CSS3, and vanilla JavaScript** (zero build step or frameworks), designed around the New Venus Clinic visual system (`#09D3BC`, `#071447`, `#FFFFFF`, `#F5F8FA`).

## Project Structure

```text
New-venus-clinic/
├── index.html                           # Homepage (16:9 clinical hero banner, services, doctor panel, packages, testimonials slider, news preview)
├── about.html                           # Clinic history, founder leadership portrait, diagnostic facilities & milestones
├── doctors.html                         # Specialist medical panel directory, OPD schedule strip & clickable profile cards
├── dr-c-r-madhu-prabhu-doss.html        # Profile: Dr. C.R. Madhu Prabhu Doss (MD, DM Cardiology • Reg. No. 65502)
├── dr-shanmuga-ashok.html               # Profile: Dr. Shanmuga Ashok (MBBS, DCH, MS ENT • Reg. No. 62818)
├── dr-madhavan.html                     # Profile: Dr. Madhavan (MS, M.Ch. Surgical Gastroenterology • Reg. No. 64900)
├── dr-vadhana.html                      # Profile: Dr. P. Vadhana (MBBS, PG Diploma Clinical Embryology • Reg. No. 71688)
├── services.html                        # Full clinical & diagnostic directory, check-up comparison, video spotlight & FAQs
├── packages.html                        # Master Health Check-Up packages (Basic Smart Check & Advanced Active Care)
├── articles.html                        # Interactive articles catalog with category filters (Press Reports & Heart Guides)
├── article.html                         # Full-article reader workspace hydrated via `?slug=...` from js/articles-data.js
├── appointments.html                    # Appointment booking form with prefill, validation & WhatsApp/email dispatch
├── contact.html                         # Clinic address, phone, WhatsApp, hours, inquiry form & Selaiyur map
├── css/
│   └── styles.css                       # Design system tokens, responsive grid/flex layouts, Lenis scroll reveals & smooth accordions
├── js/
│   ├── lenis.min.js                     # Lenis 1.1.20 smooth scroll runtime
│   ├── articles-data.js                 # Structured store for all 14 press articles & preventive patient guides
│   └── main.js                          # Lenis lifecycle, header/drawer state, testimonial carousel, FAQ transitions, forms & article reader
├── assets/
│   ├── icons/
│   │   └── new-venus-favicon.png        # Official clinic favicon & Apple touch icon
│   └── images/                          # Optimized production photography & clinic logo (hero, doctors, facility, press coverage)
├── about-us/ ... wpbc-booking/          # 18 legacy WordPress URL redirect stubs (clean compatibility paths)
├── favicon.ico                          # Browser root icon
├── .editorconfig                        # Consistent 2-space indentation, UTF-8 & LF formatting rules
├── .gitignore                           # OS/editor exclusions
└── README.md                            # Project documentation & structure overview
```

## Asset Inventory (`assets/images/`)

- **Hero & Facility Photography:** `hero-banner.jpg` (`1672×941`), `about-clinic.jpg`, `about-heart-care.jpg`, `about-surgeons.jpg`, `how-we-work.jpg`, `service-monitoring.jpg`, `service-patient-care.jpg`
- **Doctor Portraits & Branding:** `logo.jpg`, `founder-madhu.jpg`, `doctor-madhu.jpg`, `doctor-ashok.jpg`
- **Press & Clinical Coverage:** `article-stent-removal.jpg`, `article-stent-infection.jpg`, `article-tamil-stent.jpg`, `article-apollo-team.jpg`, `article-press-lineup.jpg`

## Local Preview

Serve the root folder over HTTP (for example on `http://127.0.0.1:8080/`):

```powershell
npx serve .
```
