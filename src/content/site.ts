export type NavLink = { label: string; href: string };
export type NavItem = NavLink | { label: string; links: NavLink[] };

const nav: NavItem[] = [
  { label: "Accueil", href: "/" },
  {
    label: "Nos services",
    links: [
      { label: "Diagnostic et stratégie marketing", href: "/diagnostic-marketing" },
      { label: "Création de sites internet", href: "/sites-internet" },
      { label: "Diagnostic de site internet", href: "/diagnostic-site-internet" },
      { label: "Solutions marketing et digitales", href: "/acquisition" },
      { label: "IA et automatisation", href: "/ia-automatisation" },
    ],
  },
  { label: "Nos offres", href: "/offres" },
  { label: "Notre méthode", href: "/#methode" },
  { label: "Nos réalisations", href: "/resultats" },
  { label: "À propos", href: "/a-propos" },
  { label: "Contact", href: "/contact" },
];

export const site = {
  brand: {
    name: "Cyberattract",
    legalName: "Cyberattract",
    tagline: "Conseil, stratégie marketing et création de sites internet",
  },
  contact: {
    phoneDisplay: "07 54 07 06 73",
    phoneHref: "tel:+33754070673",
    email: "contact@cyberattract.fr",
    emailHref: "mailto:contact@cyberattract.fr",
    hours: "Du lundi au vendredi, de 9 h à 20 h",
    hoursShort: "Lun–Ven · 9 h–20 h",
    area: "France entière",
  },
  seo: {
    titleDefault: "Cyberattract | Agence de stratégie marketing et création de sites internet",
    descriptionDefault:
      "Agence de conseil en stratégie marketing : diagnostic marketing, étude de marché, création de sites internet et accompagnement marketing pour TPE et PME.",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://cyberattract.fr",
  },
  nav,
  footerServices: [
    { label: "Diagnostic et stratégie marketing", href: "/diagnostic-marketing" },
    { label: "Création de sites internet", href: "/sites-internet" },
    { label: "Diagnostic de site internet", href: "/diagnostic-site-internet" },
    { label: "Solutions marketing et digitales", href: "/acquisition" },
    { label: "IA et automatisation", href: "/ia-automatisation" },
    { label: "Suivi & conversion", href: "/suivi-conversion" },
  ],
  footerLegal: [
    { label: "Mentions légales", href: "/mentions-legales" },
    { label: "Politique de confidentialité", href: "/politique-confidentialite" },
    { label: "Politique de cookies", href: "/politique-cookies" },
  ],
  headerCta: "Parlons de votre projet",
  showPublicPrices: true,
} as const;

export const expertiseMarquee = [
  "Diagnostic marketing",
  "Stratégie marketing",
  "Étude de marché",
  "Analyse concurrentielle",
  "Création de sites internet",
  "Audit de site internet",
  "Marketing digital",
  "Accompagnement marketing",
];
