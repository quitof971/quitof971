export type AcquisitionFeatureDetail = {
  title: string;
  text: string;
};

export const acquisitionFeatureDetails: AcquisitionFeatureDetail[] = [
  {
    title: "Google Ads Search",
    text: "Des campagnes construites sur les recherches réelles de vos futurs clients, service par service.",
  },
  {
    title: "Landing pages",
    text: "Une page dédiée par service ou par offre, pensée pour donner envie de passer à l'action.",
  },
  {
    title: "Mots-clés et annonces",
    text: "Une sélection de mots-clés pertinents, des mots-clés négatifs et des annonces qui correspondent à vos offres.",
  },
  {
    title: "Ciblage géographique",
    text: "Une diffusion limitée à votre zone commerciale réelle, pour éviter le budget perdu.",
  },
  {
    title: "Appels et formulaires",
    text: "Un bouton d'appel et un formulaire visibles, adaptés au mobile comme au bureau.",
  },
  {
    title: "Tracking des conversions",
    text: "Un suivi des appels et des formulaires pour savoir d'où viennent réellement les demandes.",
  },
  {
    title: "CRM / pipeline commercial",
    text: "Un espace pour centraliser les prospects et suivre leur statut, sans usine à gaz à apprendre.",
  },
  {
    title: "Reporting",
    text: "Un point régulier sur les résultats : coûts, volumes, qualité des demandes.",
  },
  {
    title: "Optimisation",
    text: "Des ajustements continus sur les mots-clés, les annonces et les landing pages.",
  },
  {
    title: "Visibilité locale",
    text: "Une présence renforcée sur les recherches et fiches locales de votre zone.",
  },
];

export const methodSteps = [
  {
    number: "01",
    title: "Définition des objectifs",
    text: "Comprendre les ambitions, les attentes, les besoins et les ressources de l'entreprise.",
  },
  {
    number: "02",
    title: "Diagnostic",
    text: "Analyser l'entreprise, son marché, ses clients, ses concurrents et ses performances marketing.",
  },
  {
    number: "03",
    title: "Identification des problématiques",
    text: "Déterminer les forces, les faiblesses, les freins et les opportunités de développement.",
  },
  {
    number: "04",
    title: "Élaboration de la stratégie",
    text: "Évaluer les différentes solutions possibles, sélectionner les plus pertinentes et construire un plan d'action adapté aux objectifs et au budget.",
  },
  {
    number: "05",
    title: "Mise en œuvre",
    text: "Déployer les solutions retenues en accord avec le client : création de site internet, publicité, SEO, CRM, automatisation ou autres actions marketing pertinentes.",
  },
  {
    number: "06",
    title: "Mesure et optimisation",
    text: "Mesurer les résultats à l'aide d'indicateurs de performance et ajuster les actions en fonction des résultats obtenus.",
  },
];

export type AIAgent = {
  id: string;
  name: string;
  problem: string;
};

export const aiAgents: AIAgent[] = [
  {
    id: "telephonique",
    name: "Agent Téléphonique",
    problem: "Appels manqués, temps passé au téléphone et demandes insuffisamment qualifiées.",
  },
  {
    id: "commercial",
    name: "Agent Commercial",
    problem: "Prospects oubliés, devis non relancés et suivi commercial irrégulier.",
  },
  {
    id: "general",
    name: "Agent Général",
    problem: "Informations dispersées, tâches répétitives et perte de temps organisationnelle.",
  },
  {
    id: "marketing",
    name: "Agent Marketing",
    problem: "L'entreprise a beaucoup à montrer mais manque de temps pour communiquer régulièrement.",
  },
  {
    id: "seo",
    name: "Agent SEO",
    problem: "Référencement peu suivi et manque de régularité dans l'amélioration des contenus.",
  },
  {
    id: "comptable",
    name: "Agent Comptable / Administratif",
    problem: "Temps administratif important et informations dispersées.",
  },
  {
    id: "juridique",
    name: "Agent Juridique",
    problem: "Temps consacré à la rédaction, à la synthèse et à l'organisation documentaire.",
  },
  {
    id: "recrutement",
    name: "Agent Recrutement",
    problem: "Candidatures dispersées et temps perdu sur les premières étapes du recrutement.",
  },
];

export const resultsProofs = [
  {
    id: "overview",
    title: "Vue d'ensemble sur 30 jours",
    file: "performances-google-ads-vue-ensemble",
    alt: "Tableau de bord Google Ads montrant impressions, interactions, taux d'interaction et coût publicitaire sur 30 jours",
  },
  {
    id: "devices",
    title: "Interactions par appareil",
    file: "performances-google-ads-interactions-par-appareil",
    alt: "Tableau de bord Google Ads montrant la répartition des interactions entre mobile, ordinateur et tablette",
  },
  {
    id: "conversions",
    title: "Conversions et diffusion",
    file: "performances-google-ads-conversions-diffusion",
    alt: "Tableau de bord Google Ads montrant les conversions enregistrées et la répartition des impressions",
  },
];

export const resultsCaption =
  "Données issues d'un compte Google Ads d'un de nos clients. Les résultats dépendent notamment de la zone, du marché, du budget, de l'offre et de la réactivité commerciale.";
