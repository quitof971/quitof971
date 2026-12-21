export type NavLink = { label: string; href: string };
export type NavDropdownItem = {
  label: string;
  links: NavLink[];
  /** Separate category displayed under the main links (e.g. "Nos packs phares"). */
  featured?: { label: string; links: NavLink[] };
};
export type NavItem = NavLink | NavDropdownItem;

const nav: NavItem[] = [
  { label: "Accueil", href: "/" },
  {
    label: "Nos services",
    links: [
      { label: "Diagnostic et stratégie marketing", href: "/diagnostic-marketing" },
      { label: "Diagnostic de site internet", href: "/diagnostic-site-internet" },
      { label: "Création de sites internet", href: "/sites-internet" },
      { label: "Accompagnement marketing", href: "/accompagnement-marketing" },
    ],
    featured: {
      label: "Nos packs phares",
      links: [
        { label: "Pack Web Performance", href: "/#pack-web-performance" },
        { label: "Pack Business Growth", href: "/#pack-business-growth" },
      ],
    },
  },
  { label: "Notre méthode", href: "/#methode" },
  { label: "À propos", href: "/a-propos" },
  { label: "FAQ", href: "/faq" },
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
    { label: "Diagnostic de site internet", href: "/diagnostic-site-internet" },
    { label: "Création de sites internet", href: "/sites-internet" },
    { label: "Accompagnement marketing", href: "/accompagnement-marketing" },
    { label: "Pack Web Performance", href: "/#pack-web-performance" },
    { label: "Pack Business Growth", href: "/#pack-business-growth" },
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
