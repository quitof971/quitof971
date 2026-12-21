export const approach = {
  eyebrow: "Notre approche",
  title: "Comprendre avant d'agir.",
  text: "Chaque entreprise possède des objectifs, des ressources et des problématiques différentes. Notre approche consiste à analyser votre situation, identifier les leviers de développement les plus pertinents et construire une stratégie adaptée à vos ambitions.",
  steps: [
    {
      title: "Analyser votre situation",
      text: "Comprendre votre entreprise, vos objectifs, vos ressources et vos problématiques.",
    },
    {
      title: "Identifier les leviers",
      text: "Repérer les leviers de développement les plus pertinents pour votre entreprise.",
    },
    {
      title: "Construire votre stratégie",
      text: "Bâtir une stratégie adaptée à vos ambitions.",
    },
  ],
};

export const philosophy = {
  text: "Cyber Attract est une agence généraliste de marketing stratégique et digital. Nous ne vendons pas systématiquement les mêmes actions à toutes les entreprises : les solutions sont sélectionnées selon vos objectifs, vos problématiques, votre marché et vos ressources.",
  chain: [
    "Objectifs",
    "Diagnostic",
    "Analyse stratégique",
    "Stratégie personnalisée",
    "Déploiement",
    "Mesure des performances",
    "Optimisation",
  ],
};

export type MainExpertise = {
  id: string;
  name: string;
  text: string;
  items: string[];
  cta: string;
  href: string;
};

export const mainExpertises: MainExpertise[] = [
  {
    id: "diagnostic",
    name: "Diagnostic et stratégie marketing",
    text: "Comprendre votre entreprise, votre marché et vos clients afin de construire une stratégie adaptée à vos objectifs.",
    items: [
      "Analyse stratégique",
      "Étude de marché",
      "Analyse concurrentielle",
      "Segmentation et ciblage",
      "Branding et positionnement",
      "Recommandations stratégiques",
      "Plan d'action personnalisé",
    ],
    cta: "Découvrir nos diagnostics",
    href: "/diagnostic-marketing",
  },
  {
    id: "sites",
    name: "Création de sites internet",
    text: "Concevoir un site internet professionnel, performant et adapté à votre stratégie de développement.",
    items: [
      "Diagnostic de site internet",
      "Création et refonte",
      "Design professionnel",
      "Expérience utilisateur",
      "Référencement naturel",
      "Optimisation des conversions",
    ],
    cta: "Découvrir nos solutions web",
    href: "/sites-internet",
  },
];
