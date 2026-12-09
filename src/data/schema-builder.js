import { CLINIC_CONFIG } from './site-config.js';

const PHYSICIANS = {
  madhu: {
    name: 'Dr. C.R. Madhu Prabhu Doss',
    jobTitle: 'Senior Consultant Interventional Cardiologist',
    specialty: 'Cardiology',
    regNo: '65502',
    image: '/assets/images/founder-madhu.jpg',
    url: '/dr-c-r-madhu-prabhu-doss.html',
  },
  ashok: {
    name: 'Dr. Shanmuga Ashok',
    jobTitle: 'Senior Consultant ENT Surgeon & Pediatrician',
    specialty: 'Otolaryngology',
    regNo: '62818',
    image: '/assets/images/doctor-ashok.jpg',
    url: '/dr-shanmuga-ashok.html',
  },
  madhavan: {
    name: 'Dr. Madhavan',
    jobTitle: 'Senior Consultant Surgical Gastroenterologist',
    specialty: 'Gastroenterology',
    regNo: '64900',
    image: '/assets/images/hero-banner.jpg',
    url: '/dr-madhavan.html',
  },
  vadhana: {
    name: 'Dr. P. Vadhana',
    jobTitle: 'General Physician & Clinical Embryologist',
    specialty: 'PrimaryCare',
    regNo: '71688',
    image: '/assets/images/about-heart-care.jpg',
    url: '/dr-vadhana.html',
  },
};

const SERVICES_FAQS = [
  {
    q: 'What does a cardiologist do?',
    a: 'A cardiologist is a medical doctor who specializes in the diagnosis, treatment, and prevention of heart-related conditions and diseases. They focus on managing heart health and the circulatory system.',
  },
  {
    q: 'What is a stress test, and why might I need one?',
    a: 'A stress test (TMT), also known as an exercise stress test, helps assess how your heart responds to physical activity. It is used to detect heart problems, especially when symptoms like chest pain or shortness of breath occur during exercise.',
  },
  {
    q: 'How can I lower my risk of heart disease?',
    a: 'To reduce your risk of heart disease, maintain a healthy lifestyle including regular exercise, a balanced diet, avoiding smoking, managing stress, and controlling conditions like high blood pressure and diabetes. Your cardiologist can provide personalized guidance.',
  },
  {
    q: 'What is an angioplasty and stent placement?',
    a: 'Angioplasty is a procedure used to open narrowed or blocked blood vessels, usually in the coronary arteries. A stent is a tiny mesh tube inserted to keep the vessel open, improving blood flow to the heart muscle to treat coronary artery disease.',
  },
  {
    q: 'When should I see a cardiologist?',
    a: 'You should consider seeing a cardiologist if you have symptoms like chest pain, shortness of breath, irregular heartbeat, high blood pressure, or a family history of heart disease. Regular check-ups are also recommended for preventive care.',
  },
  {
    q: 'What is an echocardiogram?',
    a: "An echocardiogram (2D ECHO) is an ultrasound of the heart. It creates images of the heart's structure and function, helping diagnose heart conditions such as valve problems, heart muscle conditions, and pumping efficiency.",
  },
  {
    q: 'What is a pacemaker, and who needs one?',
    a: 'A pacemaker is a device that helps regulate an irregular heartbeat by sending electrical signals to the heart. It is typically recommended for people with bradycardia (slow heart rate) or certain heart rhythm disorders.',
  },
  {
    q: 'How can I make an appointment with a cardiologist?',
    a: 'You can call our reception desk at +91 77083 17826 / +91 70103 15857, message WhatsApp on +91 81480 70207, or submit your slot request on our Appointments page.',
  },
];

function isProfileUrl(url) {
  if (!url) return false;
  try {
    return new URL(url).pathname.replaceAll('/', '').length > 0;
  } catch {
    return false;
  }
}

function buildClinicEntity() {
  const base = CLINIC_CONFIG.siteUrl;
  const sameAs = Object.values(CLINIC_CONFIG.social).filter(isProfileUrl);
  return {
    '@type': 'MedicalClinic',
    '@id': `${base}/#clinic`,
    name: CLINIC_CONFIG.brandName,
    url: `${base}/`,
    logo: `${base}/${CLINIC_CONFIG.logoPath}`,
    image: CLINIC_CONFIG.ogImage,
    telephone: ['+917708317826', '+917010315857'],
    email: CLINIC_CONFIG.email.address,
    medicalSpecialty: ['Cardiology', 'Otolaryngology', 'Gastroenterology', 'PrimaryCare'],
    sameAs,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '200, Sri Subiksham Flats, Chitlapakkam Main Road, Ganesh Nagar, Selaiyur',
      addressLocality: 'Chennai',
      addressRegion: 'TN',
      postalCode: '600073',
      addressCountry: 'IN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '10:00',
        closes: '12:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '18:00',
        closes: '21:00',
      },
    ],
  };
}

function buildBreadcrumbSchema(meta) {
  if (!meta.breadcrumb || !meta.canonicalPath) return null;
  const base = CLINIC_CONFIG.siteUrl;
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` }];
  if (meta.doctorKey) {
    items.push({ '@type': 'ListItem', position: 2, name: 'Doctors', item: `${base}/doctors.html` });
    items.push({
      '@type': 'ListItem',
      position: 3,
      name: meta.breadcrumb,
      item: `${base}${meta.canonicalPath}`,
    });
  } else {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.breadcrumb,
      item: `${base}${meta.canonicalPath}`,
    });
  }
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildStructuredDataJson(file, meta) {
  if (meta.noindex) return '';
  const base = CLINIC_CONFIG.siteUrl;
  const graph = [buildClinicEntity()];
  const breadcrumb = buildBreadcrumbSchema(meta);
  if (breadcrumb) graph.push(breadcrumb);

  if (meta.doctorKey && PHYSICIANS[meta.doctorKey]) {
    const doc = PHYSICIANS[meta.doctorKey];
    graph.push({
      '@type': 'Physician',
      '@id': `${base}${doc.url}#physician`,
      name: doc.name,
      jobTitle: doc.jobTitle,
      medicalSpecialty: doc.specialty,
      identifier: `TNMC Reg. No. ${doc.regNo}`,
      image: `${base}${doc.image}`,
      url: `${base}${doc.url}`,
      worksFor: { '@id': `${base}/#clinic` },
    });
  }

  if (file === 'services.html') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: SERVICES_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  if (file === 'articles.html' || file === 'article.html') {
    graph.push({
      '@type': file === 'articles.html' ? 'CollectionPage' : 'MedicalWebPage',
      name: meta.title,
      description: meta.description,
      url: `${base}${meta.canonicalPath}`,
      publisher: { '@id': `${base}/#clinic` },
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}
