export const DISCIPLINES = [
  {
    id: 'biosafety-clean-air',
    name: 'Biosafety & Clean Air',
    shortDesc: 'Class I/II/III biosafety cabinets, laminar flow benches, fume hoods, and modular clean rooms.',
    accent: 'from-medical/15 to-aqua/25',
  },
  {
    id: 'sterilization-cold-chain',
    name: 'Sterilization & Cold Chain',
    shortDesc: 'Hospital steam autoclaves, -86°C ultra-low freezers, blood bank refrigerators, and freeze dryers.',
    accent: 'from-navy/10 to-medical/20',
  },
  {
    id: 'diagnostics-pathology',
    name: 'Clinical Diagnostics & Pathology',
    shortDesc: '5-part hematology analyzers, ELISA readers, histology processors, and research microscopes.',
    accent: 'from-aqua/25 to-tint',
  },
  {
    id: 'analytical-chemistry',
    name: 'Analytical & Electrochemistry',
    shortDesc: 'UV-Vis spectrophotometers, pH & ion meters, chromatography, precision balances, and testing systems.',
    accent: 'from-medical/15 to-tint',
  },
  {
    id: 'molecular-microbiology',
    name: 'Molecular, PCR & Microbiology',
    shortDesc: 'Real-time qPCR platforms, thermal cyclers, CO₂ incubators, electrophoresis, and culture systems.',
    accent: 'from-navy/10 to-aqua/25',
  },
  {
    id: 'sample-prep-thermal',
    name: 'Sample Prep & Thermal Systems',
    shortDesc: 'High-speed refrigerated centrifuges, drying ovens, rotary evaporators, shakers, and water baths.',
    accent: 'from-aqua/20 to-medical/15',
  },
  {
    id: 'surgical-clinical-care',
    name: 'Surgical & Clinical Care',
    shortDesc: 'ICU beds, laparoscopic towers, hemodialysis units, orthopedic instruments, and dental suites.',
    accent: 'from-medical/20 to-navy/10',
  },
  {
    id: 'lab-infrastructure',
    name: 'Lab Infrastructure & Water Systems',
    shortDesc: 'RO & Type-I water purification plants, ergonomic lab furniture, vacuum pumps, and pipetting.',
    accent: 'from-tint to-aqua/25',
  },
];

export const DISCIPLINE_MAP = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));

export const CONTACT_INFO = {
  phoneDisplay: '0772250012',
  phoneHref: 'tel:0772250012',
  whatsappNumber: '256752195921',
  whatsappDisplay: '+256 752 195 921',
  whatsappHref: 'https://wa.me/256752195921',
  email: 'info@kizlabug.com',
  emailHref: 'mailto:info@kizlabug.com',
  regions: ['Uganda', 'Democratic Republic of the Congo (DRC)', 'South Sudan'],
};
