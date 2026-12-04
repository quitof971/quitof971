/**
 * Déploiement de la stratégie marketing : prestation entièrement personnalisée
 * sur devis. Google Ads, SEO, CRM, IA, automatisation… ne sont PAS des offres
 * indépendantes : ce sont des outils mobilisés au sein de la stratégie.
 */
export const strategyDeployment = {
  id: "deploiement-strategie-marketing",
  eyebrow: "Déploiement de la stratégie marketing",
  badge: "Prestation sur devis",
  title: "Des solutions sélectionnées selon les résultats de votre diagnostic.",
  text: "Une prestation entièrement personnalisée, sur devis. À partir du diagnostic et de vos objectifs, nous retenons les solutions les plus pertinentes pour votre entreprise, puis nous les déployons et en mesurons les effets.",
  leversTitle: "Des outils au service de votre stratégie",
  leversText:
    "Google Ads, référencement naturel, CRM, intelligence artificielle, automatisation et autres leviers marketing ne sont pas des offres indépendantes : ce sont des outils que nous mobilisons, si nécessaire, dans le cadre d'une stratégie marketing personnalisée.",
  note: "Aucun pack et aucun tarif prédéfini : chaque proposition est établie sur devis, à partir de vos objectifs et des résultats du diagnostic.",
  cta: "Discutons de votre projet",
  secondaryCta: "Découvrir nos diagnostics marketing",
  secondaryHref: "/diagnostic-marketing#offres-diagnostic",
};

export type LeverFamily = {
  id: string;
  name: string;
  intro: string;
  items: string[];
};

export const leverFamilies: LeverFamily[] = [
  {
    id: "acquisition-visibilite",
    name: "Acquisition et visibilité",
    intro: "Gagner en visibilité auprès des bons prospects, avec les leviers adaptés à votre marché.",
    items: ["Google Ads", "Référencement naturel", "Publicité digitale", "Landing pages", "Acquisition de clients"],
  },
  {
    id: "developpement-marketing-commercial",
    name: "Développement marketing et commercial",
    intro: "Structurer votre marketing et votre démarche commerciale pour mieux convertir, suivre et fidéliser.",
    items: [
      "Stratégie marketing",
      "Branding et positionnement",
      "Stratégie de contenu",
      "Optimisation des conversions",
      "CRM et suivi commercial",
      "Fidélisation des clients",
    ],
  },
  {
    id: "intelligence-artificielle",
    name: "Intelligence artificielle et automatisation",
    intro: "Automatiser les tâches répétitives et fluidifier la relation avec vos prospects, en complément de vos équipes.",
    items: [
      "Assistants intelligents",
      "Agents téléphoniques IA",
      "Qualification des prospects",
      "Prise de rendez-vous automatisée",
      "Relances automatisées",
      "Automatisation des tâches",
      "Intégration aux outils CRM",
    ],
  },
  {
    id: "analyse-optimisation",
    name: "Analyse et optimisation",
    intro: "Mesurer vos actions pour décider à partir de données fiables et ajuster votre marketing dans la durée.",
    items: ["Tracking", "Reporting", "Analyse des indicateurs de performance", "Optimisation des actions marketing"],
  },
];
