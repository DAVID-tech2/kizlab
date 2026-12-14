export const DISCIPLINES = [
  {
    id: 'biosafety-clean-air',
    name: 'Biosafety & Clean Air',
    shortDesc: 'Class I/II/III biosafety cabinets, laminar flow benches, fume hoods, and modular clean rooms.',
  },
  {
    id: 'sterilization-cold-chain',
    name: 'Sterilization & Cold Chain',
    shortDesc: 'Hospital steam autoclaves, -86°C ultra-low freezers, blood bank refrigerators, and freeze dryers.',
  },
  {
    id: 'diagnostics-pathology',
    name: 'Clinical Diagnostics & Pathology',
    shortDesc: '5-part hematology analyzers, ELISA readers, histology processors, and research microscopes.',
  },
  {
    id: 'analytical-chemistry',
    name: 'Analytical & Electrochemistry',
    shortDesc: 'UV-Vis spectrophotometers, pH & ion meters, chromatography, precision balances, and testing systems.',
  },
  {
    id: 'molecular-microbiology',
    name: 'Molecular, PCR & Microbiology',
    shortDesc: 'Real-time qPCR platforms, thermal cyclers, CO₂ incubators, electrophoresis, and culture systems.',
  },
  {
    id: 'sample-prep-thermal',
    name: 'Sample Prep & Thermal Systems',
    shortDesc: 'High-speed refrigerated centrifuges, drying ovens, rotary evaporators, shakers, and water baths.',
  },
  {
    id: 'surgical-clinical-care',
    name: 'Surgical & Clinical Care',
    shortDesc: 'ICU beds, laparoscopic towers, hemodialysis units, orthopedic instruments, and dental suites.',
  },
  {
    id: 'lab-infrastructure',
    name: 'Lab Infrastructure & Water Systems',
    shortDesc: 'RO & Type-I water purification plants, ergonomic lab furniture, vacuum pumps, and pipetting.',
  },
];

export const DISCIPLINE_MAP = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));

export const CONTACT_INFO = {
  phoneDisplay: '+256 772 250 012',
  phoneRaw: '0772250012',
  phoneHref: 'tel:+256772250012',
  whatsappNumber: '256752195921',
  whatsappDisplay: '+256 752 195 921',
  whatsappHref: 'https://wa.me/256752195921',
  email: 'info@kizlabug.com',
  emailHref: 'mailto:info@kizlabug.com',
  address: 'Gabula Road, Jinja City, Uganda',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Gabula+Road,+Jinja,+Uganda&t=&z=16&ie=UTF8&iwloc=&output=embed',
  mapDirectionsUrl: 'https://www.google.com/maps/search/?api=1&query=Gabula+Road,+Jinja,+Uganda',
  regions: ['Uganda', 'Democratic Republic of the Congo (DRC)', 'South Sudan'],
};
