import { contactHref } from "@/lib/contact";

/**
 * Nos packs phares : une prestation initiale (investissement ponctuel) associée
 * à un accompagnement mensuel personnalisé. Aucun tarif n'est affiché : le prix
 * final est établi sur devis. La remise de 20 % porte sur les honoraires de
 * Cyber Attract, par rapport au cumul des prestations équivalentes souscrites
 * séparément.
 */
export type Pack = {
  id: string;
  name: string;
  signature: string;
  /** Short list displayed by default on the card. */
  included: string[];
  initial: { items: string[] };
  monthly: { title: string; items: string[] };
  /** Sentence explaining that the exact scope is tailored (shown in the details). */
  adaptation: string;
  cta: string;
  href: string;
};

export const packsSection = {
  id: "packs-phares",
  eyebrow: "Nos packs phares",
  title: "Nos packs phares",
  subtitle:
    "Des solutions complètes pour développer votre entreprise, optimiser vos performances et bénéficier de 20 % d'économies sur nos prestations.",
  discountLabel: "-20 %",
  discountMention: "20 % d'économies par rapport aux prestations souscrites séparément.",
  discountScope:
    "La remise de 20 % porte sur les honoraires de Cyber Attract, pour les prestations initiales comme pour l'accompagnement mensuel, par rapport au cumul des prestations équivalentes souscrites séparément. Elle ne s'applique pas aux budgets publicitaires, aux licences ni aux frais de prestataires externes. Les montants définitifs sont établis sur devis personnalisé.",
  includedLabel: "Prestations incluses",
  pricingLabel: "Tarification",
  initialLabel: "Investissement initial",
  initialKind: "Paiement ponctuel",
  monthlyLabel: "Abonnement mensuel",
  monthlyKind: "Paiement récurrent",
  initialListTitle: "Prestations initiales",
  quoteLabel: "Sur devis personnalisé",
  more: "En savoir plus",
  less: "Voir moins",
  footnote:
    "Nos prestations restent disponibles individuellement : vous pouvez les souscrire sans acheter de pack.",
};

export const packs: Pack[] = [
  {
    id: "pack-web-performance",
    name: "Web Performance",
    signature: "Développez votre présence digitale et optimisez durablement vos performances.",
    included: ["Diagnostic Web", "Création ou refonte de site internet", "Accompagnement Web sur mesure"],
    initial: {
      items: [
        "Diagnostic Web",
        "Analyse des besoins et des objectifs",
        "Création ou refonte du site internet",
        "Conception stratégique du site",
        "Optimisation de l'expérience utilisateur",
        "Configuration des outils de suivi des performances",
      ],
    },
    monthly: {
      title: "Accompagnement mensuel sur mesure",
      items: [
        "Référencement naturel (SEO)",
        "Analyse des données",
        "Analyse du trafic et du comportement des visiteurs",
        "Suivi des conversions",
        "Optimisation continue du site internet",
        "Maintenance et entretien",
        "Suivi des performances techniques",
        "Reporting et recommandations",
      ],
    },
    adaptation:
      "Le contenu exact de l'accompagnement est adapté aux besoins et aux objectifs du client.",
    cta: "Personnaliser mon pack",
    href: contactHref("Pack Web Performance"),
  },
  {
    id: "pack-business-growth",
    name: "Business Growth",
    signature: "Transformez votre stratégie marketing en un véritable levier de développement.",
    included: [
      "Diagnostic marketing stratégique",
      "Stratégie marketing personnalisée",
      "Accompagnement marketing sur mesure",
    ],
    initial: {
      items: [
        "Diagnostic marketing stratégique",
        "Analyse de l'entreprise et de son environnement",
        "Identification des forces et des faiblesses",
        "Identification des opportunités de développement",
        "Analyse des écarts entre la situation actuelle et les objectifs",
        "Comparaison et sélection des solutions stratégiques",
        "Construction de la stratégie marketing personnalisée",
        "Élaboration du plan d'action",
        "Définition des indicateurs de performance",
      ],
    },
    monthly: {
      title: "Accompagnement marketing mensuel sur mesure",
      items: [
        "Déploiement de la stratégie marketing",
        "Mise en œuvre des actions prioritaires",
        "Analyse des données et des KPI",
        "Suivi des objectifs",
        "Optimisation des actions marketing",
        "Ajustement de la stratégie",
        "Reporting des performances",
        "Identification de nouvelles opportunités de développement",
      ],
    },
    adaptation:
      "Les actions marketing sont sélectionnées en fonction des résultats du diagnostic, des objectifs, des ressources et du budget de l'entreprise. Les leviers marketing ne sont pas systématiquement inclus dans chaque accompagnement.",
    cta: "Personnaliser mon pack",
    href: contactHref("Pack Business Growth"),
  },
];
