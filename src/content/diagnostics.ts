import { contactHref } from "@/lib/contact";

export type CompareOffer = {
  id: string;
  name: string;
  price: string;
  priceNote?: string;
  badge?: string;
  featured?: boolean;
  description: string;
  profile: string;
  highlights: string[];
  keyOutput?: { label: string; value: string };
  included?: string[];
  deliverables?: string[];
  cta: string;
  href: string;
};

export type CompareRow = {
  feature: string;
  values: string[];
};

/* -------------------------------------------------------------------------- */
/* Diagnostics marketing                                                       */
/* -------------------------------------------------------------------------- */

export const marketingDiagnostics: CompareOffer[] = [
  {
    id: "marketing-express",
    name: "Diagnostic Express",
    price: "150 à 250 €",
    description:
      "Une première analyse de votre entreprise pour identifier rapidement vos principaux axes d'amélioration.",
    profile: "Pour les entreprises souhaitant identifier rapidement leurs principaux axes d'amélioration.",
    highlights: [
      "Identification des objectifs",
      "Analyse rapide du marché et de la clientèle cible",
      "Analyse concurrentielle simplifiée",
      "Audit de la présence digitale",
      "Recommandations prioritaires",
      "Plan d'action sur 30 jours",
    ],
    keyOutput: { label: "Livrable principal", value: "Rapport synthétique de 5 à 8 pages" },
    included: [
      "Identification des objectifs.",
      "Analyse générale de l'entreprise.",
      "Analyse rapide du marché.",
      "Identification de la clientèle cible.",
      "Analyse concurrentielle simplifiée.",
      "Analyse du positionnement.",
      "Audit de la présence digitale.",
      "Identification des forces et faiblesses.",
      "Recommandations prioritaires.",
      "Plan d'action sur 30 jours.",
    ],
    deliverables: [
      "Rapport synthétique de 5 à 8 pages.",
      "Liste des actions prioritaires.",
      "Recommandations personnalisées.",
    ],
    cta: "Choisir le diagnostic Express",
    href: contactHref("Diagnostic marketing stratégique", "Diagnostic marketing Express"),
  },
  {
    id: "marketing-strategique",
    name: "Diagnostic Stratégique",
    price: "490 à 790 €",
    badge: "Recommandé",
    featured: true,
    description:
      "Une analyse structurée de votre entreprise et de votre marché pour construire une stratégie de développement personnalisée.",
    profile:
      "Pour les entreprises souhaitant structurer leur marketing et construire une véritable stratégie de développement.",
    highlights: [
      "Tous les éléments du diagnostic Express",
      "Étude de marché et benchmarking concurrentiel",
      "Buyer personas, segmentation et ciblage",
      "Analyse SWOT et marketing mix 7P",
      "Stratégie personnalisée et recommandations budgétaires",
      "Plan d'action sur 30, 60 et 90 jours",
    ],
    keyOutput: { label: "Livrable principal", value: "Rapport stratégique de 15 à 25 pages" },
    included: [
      "Tous les éléments du diagnostic Express.",
      "Analyse approfondie de l'entreprise.",
      "Étude de marché.",
      "Recherche quantitative et qualitative selon les données disponibles.",
      "Analyse concurrentielle et benchmarking.",
      "Analyse des clients et de leurs comportements.",
      "Segmentation et ciblage.",
      "Création de buyer personas.",
      "Analyse du branding.",
      "Analyse du positionnement et de la proposition de valeur.",
      "Identification de l'avantage concurrentiel.",
      "Analyse des produits et services.",
      "Analyse du marketing mix 7P.",
      "Audit marketing digital et commercial.",
      "Analyse SWOT.",
      "Identification des opportunités de développement.",
      "Élaboration d'une stratégie personnalisée.",
      "Recommandations budgétaires.",
      "Plan d'action sur 30, 60 et 90 jours.",
      "Définition des indicateurs de performance.",
    ],
    deliverables: [
      "Rapport stratégique de 15 à 25 pages.",
      "Stratégie marketing personnalisée.",
      "Plan d'action hiérarchisé.",
      "Recommandations budgétaires.",
      "Indicateurs de performance.",
    ],
    cta: "Choisir le diagnostic Stratégique",
    href: contactHref("Diagnostic marketing stratégique", "Diagnostic marketing Stratégique"),
  },
  {
    id: "marketing-premium",
    name: "Diagnostic Premium",
    price: "À partir de 1 200 €",
    priceNote: "De 1 200 à 2 000 € et plus selon la complexité",
    description:
      "Une analyse complète de votre modèle économique et de votre secteur pour accélérer votre développement.",
    profile:
      "Pour les entreprises souhaitant approfondir leur stratégie, accélérer leur développement ou revoir leur positionnement.",
    highlights: [
      "Tous les éléments du diagnostic Stratégique",
      "Analyse du modèle économique, du secteur et PESTEL",
      "Études quantitative et qualitative approfondies",
      "Construction et évaluation de scénarios stratégiques",
      "Stratégie de développement personnalisée",
      "Plan d'action sur 6 à 12 mois",
    ],
    keyOutput: { label: "Livrable principal", value: "Rapport complet de 30 à 60 pages" },
    included: [
      "Tous les éléments du diagnostic Stratégique.",
      "Analyse complète du modèle économique.",
      "Recherches primaires et secondaires approfondies.",
      "Étude quantitative et qualitative approfondie.",
      "Analyse de l'environnement macroéconomique.",
      "Analyse PESTEL.",
      "Analyse approfondie du secteur.",
      "Analyse de l'attractivité du marché.",
      "Analyse des parts de marché lorsque les données sont disponibles.",
      "Analyse approfondie des concurrents.",
      "Identification des opportunités de croissance.",
      "Analyse complète de l'expérience client.",
      "Analyse du cycle de vie des produits.",
      "Analyse du portefeuille de produits et services.",
      "Analyse approfondie du branding et du positionnement.",
      "Analyse des performances commerciales et marketing.",
      "Analyse financière liée aux décisions marketing.",
      "Construction de scénarios stratégiques.",
      "Évaluation des différentes solutions.",
      "Sélection des solutions les plus pertinentes.",
      "Prévisions et recommandations budgétaires.",
      "Stratégie de développement personnalisée.",
      "Plan d'action sur 6 à 12 mois.",
      "Définition des KPI et méthode de suivi.",
    ],
    deliverables: [
      "Rapport complet de 30 à 60 pages.",
      "Stratégie marketing approfondie.",
      "Feuille de route stratégique.",
      "Plan d'action détaillé.",
      "Recommandations budgétaires.",
      "Tableau de suivi des performances.",
    ],
    cta: "Choisir le diagnostic Premium",
    href: contactHref("Diagnostic marketing stratégique", "Diagnostic marketing Premium"),
  },
];

export const marketingDiagnosticColumns = ["Diagnostic Express", "Diagnostic Stratégique", "Diagnostic Premium"];

export const marketingComparisonRows: CompareRow[] = [
  { feature: "Prix", values: ["150 à 250 €", "490 à 790 €", "À partir de 1 200 €"] },
  { feature: "Analyse interne", values: ["Simplifié", "Détaillé", "Approfondi"] },
  { feature: "Étude de marché", values: ["Simplifié", "Détaillé", "Approfondi"] },
  { feature: "Analyse concurrentielle", values: ["Simplifié", "Détaillé", "Approfondi"] },
  { feature: "Analyse client", values: ["Simplifié", "Détaillé", "Approfondi"] },
  { feature: "Buyer personas", values: ["—", "✓", "✓"] },
  { feature: "Segmentation", values: ["—", "✓", "✓"] },
  { feature: "Branding", values: ["—", "Détaillé", "Approfondi"] },
  { feature: "Positionnement", values: ["Simplifié", "Détaillé", "Approfondi"] },
  { feature: "Marketing mix", values: ["—", "Analyse 7P", "Analyse 7P"] },
  { feature: "Audit digital", values: ["Simplifié", "Détaillé", "Détaillé"] },
  { feature: "Audit commercial", values: ["—", "Détaillé", "Approfondi"] },
  { feature: "SWOT", values: ["Forces et faiblesses", "✓", "✓"] },
  { feature: "PESTEL", values: ["—", "—", "✓"] },
  { feature: "Recherche primaire", values: ["—", "Selon les données disponibles", "Approfondie"] },
  { feature: "Analyse financière marketing", values: ["—", "—", "✓"] },
  { feature: "Stratégie personnalisée", values: ["—", "✓", "Approfondie"] },
  { feature: "Budget prévisionnel", values: ["—", "Recommandations", "Prévisions et recommandations"] },
  { feature: "Indicateurs de performance", values: ["—", "✓", "KPI et méthode de suivi"] },
  { feature: "Durée du plan d'action", values: ["30 jours", "30, 60 et 90 jours", "6 à 12 mois"] },
  { feature: "Rapport final", values: ["5 à 8 pages", "15 à 25 pages", "30 à 60 pages"] },
];

export const diagnosticBenefits = [
  "Comprendre votre situation actuelle",
  "Identifier vos problématiques",
  "Déterminer vos forces, vos faiblesses et vos opportunités de développement",
  "Déterminer les actions les plus pertinentes pour atteindre vos objectifs",
  "Obtenir des recommandations concrètes et une stratégie exploitable",
  "Adapter les actions à vos objectifs et à votre budget",
];

export const diagnosticNotice =
  "Le diagnostic débouche sur des recommandations concrètes et une stratégie exploitable. La mise en œuvre des solutions constitue une prestation distincte du diagnostic, sauf mention contraire dans une offre.";

/* -------------------------------------------------------------------------- */
/* Diagnostics de site internet                                                */
/* -------------------------------------------------------------------------- */

export const webDiagnostics: CompareOffer[] = [
  {
    id: "web-express",
    name: "Diagnostic Web Express",
    price: "99 à 149 €",
    description: "Une analyse rapide de votre site pour repérer ses principaux points d'amélioration.",
    profile: "Pour obtenir rapidement une vision claire des points à améliorer sur votre site.",
    highlights: [
      "Identification des objectifs",
      "Analyse du design et de la navigation",
      "Compatibilité mobile",
      "Vérification SEO de base et de la vitesse",
      "Analyse des appels à l'action",
      "Recommandations prioritaires",
    ],
    keyOutput: { label: "Recommandations", value: "Prioritaires" },
    included: [
      "Identification des objectifs.",
      "Analyse rapide de la cible.",
      "Analyse du design.",
      "Analyse de la navigation.",
      "Compatibilité mobile.",
      "Analyse des contenus.",
      "Vérification SEO de base.",
      "Vérification de la vitesse.",
      "Analyse des appels à l'action.",
      "Recommandations prioritaires.",
    ],
    cta: "Choisir le diagnostic Web Express",
    href: contactHref("Diagnostic Web", "Diagnostic Web Express"),
  },
  {
    id: "web-complet",
    name: "Diagnostic Web Complet",
    price: "249 à 449 €",
    badge: "Recommandé",
    featured: true,
    description:
      "Une analyse approfondie de l'expérience utilisateur, du référencement et des performances de votre site.",
    profile: "Pour comprendre en détail ce qui peut être amélioré sur votre site.",
    highlights: [
      "Tous les éléments du diagnostic Web Express",
      "Analyse approfondie de l'expérience utilisateur",
      "Analyse du référencement naturel et des mots-clés",
      "Analyse concurrentielle et des conversions",
      "Performances techniques et accessibilité",
      "Plan d'action hiérarchisé",
    ],
    keyOutput: { label: "Recommandations", value: "Détaillées et plan d'action hiérarchisé" },
    included: [
      "Tous les éléments du diagnostic Web Express.",
      "Analyse approfondie de l'expérience utilisateur.",
      "Analyse de la structure du site.",
      "Analyse concurrentielle.",
      "Analyse du référencement naturel.",
      "Analyse des mots-clés.",
      "Analyse du parcours utilisateur.",
      "Analyse des conversions.",
      "Analyse des performances techniques.",
      "Vérification de l'accessibilité.",
      "Recommandations détaillées.",
      "Plan d'action hiérarchisé.",
    ],
    cta: "Choisir le diagnostic Web Complet",
    href: contactHref("Diagnostic Web", "Diagnostic Web Complet"),
  },
  {
    id: "web-premium",
    name: "Diagnostic Web Premium",
    price: "590 à 990 €",
    description:
      "Une analyse stratégique de votre site et de son positionnement digital, pour définir une stratégie d'optimisation.",
    profile: "Pour construire une stratégie d'optimisation de votre site internet.",
    highlights: [
      "Tous les éléments du diagnostic Web Complet",
      "Analyse stratégique du site et du positionnement digital",
      "Audit SEO et benchmark concurrentiel approfondis",
      "Stratégie de contenu et parcours de conversion",
      "Recommandations UX/UI, techniques et stratégiques",
      "Stratégie d'optimisation et plan d'action détaillé",
    ],
    keyOutput: { label: "Recommandations", value: "Techniques et stratégiques, plan d'action détaillé" },
    included: [
      "Tous les éléments du diagnostic Web Complet.",
      "Analyse stratégique du site internet.",
      "Analyse approfondie du positionnement digital.",
      "Benchmark concurrentiel approfondi.",
      "Audit SEO approfondi.",
      "Analyse de la stratégie de contenu.",
      "Analyse du parcours de conversion.",
      "Analyse des données disponibles.",
      "Analyse de l'intégration des outils marketing.",
      "Recommandations techniques et stratégiques.",
      "Proposition de nouvelle arborescence si nécessaire.",
      "Recommandations UX/UI.",
      "Stratégie d'optimisation.",
      "Plan d'action détaillé.",
    ],
    cta: "Choisir le diagnostic Web Premium",
    href: contactHref("Diagnostic Web", "Diagnostic Web Premium"),
  },
];

export const webDiagnosticColumns = ["Web Express", "Web Complet", "Web Premium"];

export const webComparisonRows: CompareRow[] = [
  { feature: "Prix", values: ["99 à 149 €", "249 à 449 €", "590 à 990 €"] },
  { feature: "Identification des objectifs", values: ["✓", "✓", "✓"] },
  { feature: "Analyse de la cible", values: ["Rapide", "Rapide", "Rapide"] },
  { feature: "Analyse du design", values: ["✓", "✓", "✓"] },
  { feature: "Analyse de la navigation", values: ["✓", "✓", "✓"] },
  { feature: "Compatibilité mobile", values: ["✓", "✓", "✓"] },
  { feature: "Analyse des contenus", values: ["✓", "✓", "✓"] },
  { feature: "Appels à l'action", values: ["✓", "✓", "✓"] },
  { feature: "SEO", values: ["De base", "Détaillé", "Approfondi"] },
  { feature: "Vitesse et performances techniques", values: ["Vitesse", "Détaillé", "Détaillé"] },
  { feature: "Expérience utilisateur", values: ["—", "Approfondie", "Approfondie"] },
  { feature: "Structure du site", values: ["—", "✓", "Nouvelle arborescence si nécessaire"] },
  { feature: "Analyse concurrentielle", values: ["—", "✓", "Benchmark approfondi"] },
  { feature: "Analyse des mots-clés", values: ["—", "✓", "✓"] },
  { feature: "Parcours et conversions", values: ["—", "Détaillé", "Approfondi"] },
  { feature: "Accessibilité", values: ["—", "✓", "✓"] },
  { feature: "Stratégie de contenu", values: ["—", "—", "✓"] },
  { feature: "Données disponibles", values: ["—", "—", "✓"] },
  { feature: "Intégration des outils marketing", values: ["—", "—", "✓"] },
  { feature: "Stratégie d'optimisation", values: ["—", "—", "✓"] },
  { feature: "Recommandations", values: ["Prioritaires", "Détaillées", "Techniques et stratégiques"] },
  { feature: "Plan d'action", values: ["—", "Hiérarchisé", "Détaillé"] },
];

export const webDiagnosticNotice =
  "Un diagnostic de site internet est une prestation d'analyse : sa mise en œuvre (refonte, optimisation, création) constitue une prestation distincte, sauf mention contraire dans une offre.";

/* -------------------------------------------------------------------------- */
/* Accompagnement marketing sur mesure                                         */
/* -------------------------------------------------------------------------- */

export const customSupport = {
  title: "Accompagnement marketing sur mesure",
  intro:
    "Notre positionnement repose sur une approche entièrement personnalisée. Après avoir réalisé un diagnostic marketing, nous identifions les problématiques de l'entreprise et élaborons la stratégie la plus adaptée à ses objectifs. Nous proposons ensuite un abonnement mensuel sur mesure pour mettre en œuvre, piloter, mesurer et optimiser cette stratégie.",
  introShort:
    "Après un diagnostic marketing, nous proposons un abonnement mensuel sur mesure pour mettre en œuvre, piloter, mesurer et optimiser votre stratégie personnalisée.",
  pricing:
    "Le contenu de l'accompagnement et son tarif mensuel sont déterminés selon les objectifs de l'entreprise, les actions nécessaires et la charge de travail. Aucune formule ni aucun tarif n'est prédéfini.",
  items: [
    "La mise en œuvre du plan d'action stratégique",
    "Le pilotage des actions marketing",
    "Le suivi des indicateurs de performance",
    "L'analyse des résultats",
    "L'optimisation continue",
    "Le reporting et les recommandations",
  ],
  badge: "Abonnement mensuel sur devis",
  reserved:
    "Cet accompagnement est exclusivement réservé aux entreprises ayant réalisé un diagnostic marketing auprès de notre agence et validé leur stratégie personnalisée.",
  cta: "Découvrir l'accompagnement marketing",
  href: "/accompagnement-marketing",
};
