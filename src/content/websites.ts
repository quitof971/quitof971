import { contactHref } from "@/lib/contact";
import type { CompareOffer } from "./diagnostics";

export const websiteOffers: CompareOffer[] = [
  {
    id: "landing-page",
    name: "Landing Page",
    price: "À partir de 490 €",
    description: "Une page unique, conçue pour présenter une offre et inciter à passer à l'action.",
    profile: "Pour présenter une offre ou un service précis.",
    highlights: [
      "Page unique",
      "Design personnalisé",
      "Responsive",
      "Formulaire de contact",
      "Appels à l'action",
      "Optimisation des conversions",
      "SEO de base",
    ],
    cta: "Demander un devis",
    href: contactHref("Création de site internet", "Landing Page"),
  },
  {
    id: "site-vitrine",
    name: "Site Internet Vitrine",
    price: "À partir de 990 €",
    description: "Un site professionnel multipage pour présenter votre entreprise et vos services.",
    profile: "Pour présenter durablement votre entreprise et vos services.",
    highlights: [
      "Site professionnel multipage",
      "Design personnalisé",
      "Présentation des services",
      "Formulaires de contact",
      "Responsive",
      "Référencement naturel de base",
      "Optimisation des performances",
      "Intégration des outils nécessaires",
    ],
    cta: "Demander un devis",
    href: contactHref("Création de site internet", "Site Internet Vitrine"),
  },
  {
    id: "site-strategique",
    name: "Site Internet Stratégique",
    price: "À partir de 1 690 €",
    badge: "Approche stratégique",
    featured: true,
    description:
      "Un site construit à partir de l'analyse de vos objectifs marketing et de votre clientèle cible.",
    profile: "Pour un site aligné sur vos objectifs commerciaux et marketing.",
    highlights: [
      "Analyse des objectifs marketing",
      "Analyse de la clientèle cible",
      "Analyse concurrentielle",
      "Stratégie de contenu",
      "Arborescence stratégique",
      "Design personnalisé",
      "Site multipage",
      "Optimisation SEO",
      "Optimisation du parcours utilisateur",
      "Optimisation des conversions",
      "Intégration des outils de suivi",
      "Recommandations stratégiques",
    ],
    cta: "Demander un devis",
    href: contactHref("Création de site internet", "Site Internet Stratégique"),
  },
];

export const websiteQuoteNote =
  "Les fonctionnalités spécifiques, les sites e-commerce et les projets complexes font l'objet d'un devis personnalisé.";

export type WebsiteStrength = {
  title: string;
  text: string;
};

export const websiteStrengths: WebsiteStrength[] = [
  {
    title: "Design personnalisé",
    text: "Une identité visuelle propre à votre entreprise, pas un modèle générique.",
  },
  {
    title: "Multi-support",
    text: "Un affichage adapté aux ordinateurs, tablettes et mobiles.",
  },
  {
    title: "Performance",
    text: "Des pages pensées pour se charger rapidement.",
  },
  {
    title: "Bonnes pratiques SEO",
    text: "Une structure construite selon les bonnes pratiques du référencement naturel.",
  },
  {
    title: "Expérience utilisateur",
    text: "Une navigation claire, pensée pour guider le visiteur vers l'action.",
  },
  {
    title: "Accompagnement personnalisé",
    text: "Un suivi tout au long du projet, de l'analyse à la mise en ligne.",
  },
];

export type WebsiteProcessStep = {
  number: string;
  title: string;
  text: string;
};

export const websiteProcess: WebsiteProcessStep[] = [
  {
    number: "01",
    title: "Analyse des besoins",
    text: "Comprendre votre activité, vos objectifs et les attentes de vos visiteurs.",
  },
  {
    number: "02",
    title: "Conception et design",
    text: "Construire une maquette fidèle à votre image et à vos objectifs commerciaux.",
  },
  {
    number: "03",
    title: "Développement et optimisation",
    text: "Développer le site et l'optimiser pour la performance et le référencement.",
  },
  {
    number: "04",
    title: "Mise en ligne et accompagnement",
    text: "Mettre le site en ligne et vous accompagner dans son évolution.",
  },
];

export type WebsiteFaqItem = {
  question: string;
  answer: string;
};

export const websiteFaqItems: WebsiteFaqItem[] = [
  {
    question: "Combien de temps faut-il pour créer un site internet ?",
    answer:
      "Le délai dépend de la taille du projet, des fonctionnalités souhaitées et de la disponibilité des contenus. Un calendrier précis est communiqué après l'analyse de vos besoins.",
  },
  {
    question: "Quel est le tarif d'un site internet ?",
    answer:
      "Nos offres débutent à 490 € pour une landing page, 990 € pour un site vitrine et 1 690 € pour un site stratégique. Le tarif final dépend du nombre de pages, des fonctionnalités et du niveau de personnalisation : les fonctionnalités spécifiques et les projets complexes font l'objet d'un devis personnalisé.",
  },
  {
    question: "Puis-je faire modifier mon site après sa mise en ligne ?",
    answer:
      "Oui. Selon vos besoins, nous pouvons vous former à la mise à jour de certains contenus ou prendre en charge les modifications pour vous.",
  },
  {
    question: "Qui s'occupe de l'hébergement et de la maintenance de mon site ?",
    answer:
      "L'hébergement et la maintenance peuvent être pris en charge par nos soins ou laissés à votre convenance, selon ce qui est défini ensemble au moment du projet.",
  },
];
