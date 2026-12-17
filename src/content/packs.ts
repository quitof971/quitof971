import { contactHref } from "@/lib/contact";

/**
 * Nos packs phares : une prestation initiale (investissement ponctuel) associée
 * à un accompagnement mensuel personnalisé. Aucun tarif n'est affiché : le prix
 * final est établi sur devis. La remise de 20 % s'applique par rapport au tarif
 * cumulé des prestations équivalentes souscrites individuellement.
 */
export type Pack = {
  id: string;
  name: string;
  signature: string;
  presentation: string;
  initial: { description: string; items: string[] };
  monthly: { title: string; description: string; items: string[] };
  quoteNote: string;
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
  discountText: "Économisez 20 % en choisissant le pack complet.",
  discountBasis:
    "Remise de 20 % par rapport au tarif cumulé des prestations équivalentes souscrites individuellement, sur les prestations initiales comme sur l'accompagnement mensuel.",
  quoteLabel: "Sur devis personnalisé",
  initialLabel: "Investissement initial",
  initialKind: "Paiement ponctuel",
  monthlyLabel: "Abonnement mensuel",
  monthlyKind: "Paiement récurrent",
  footnote:
    "Nos prestations restent disponibles individuellement : vous pouvez les souscrire sans acheter de pack.",
};

export const packs: Pack[] = [
  {
    id: "pack-web-performance",
    name: "Pack Web Performance",
    signature: "Créez, développez et optimisez votre présence digitale.",
    presentation:
      "Une solution complète destinée aux entreprises souhaitant créer ou refondre leur site internet tout en bénéficiant d'un accompagnement régulier pour développer leur visibilité et améliorer leurs performances digitales.",
    initial: {
      description: "Paiement ponctuel correspondant au diagnostic Web et à la création du site internet.",
      items: [
        "Diagnostic Web",
        "Analyse des objectifs et des besoins de l'entreprise",
        "Création ou refonte du site internet",
        "Conception stratégique du site",
        "Optimisation de l'expérience utilisateur",
        "Configuration des outils de suivi adaptés",
      ],
    },
    monthly: {
      title: "Accompagnement mensuel personnalisé",
      description:
        "Paiement récurrent correspondant à l'accompagnement personnalisé, au SEO, à l'analyse des données, à l'optimisation et à la maintenance du site.",
      items: [
        "Référencement naturel (SEO)",
        "Analyse des données du site internet",
        "Suivi du trafic et du comportement des utilisateurs",
        "Analyse des conversions",
        "Optimisation continue du site internet",
        "Amélioration des performances techniques",
        "Maintenance et entretien du site internet",
        "Reporting des performances",
        "Ajustements selon les objectifs de l'entreprise",
      ],
    },
    quoteNote:
      "Le prix final est déterminé sur devis en fonction du diagnostic sélectionné, de l'offre de création de site internet et du périmètre de l'accompagnement.",
    cta: "Personnaliser mon pack Web Performance",
    href: contactHref("Pack Web Performance"),
  },
  {
    id: "pack-business-growth",
    name: "Pack Business Growth",
    signature: "De l'analyse stratégique au développement de votre entreprise.",
    presentation:
      "Une solution complète destinée aux entreprises souhaitant améliorer leurs performances marketing et commerciales grâce à une stratégie personnalisée, fondée sur une analyse approfondie de leur activité et de leur environnement.",
    initial: {
      description:
        "Paiement ponctuel correspondant au diagnostic marketing stratégique et à la construction de la stratégie personnalisée.",
      items: [
        "Diagnostic marketing stratégique",
        "Analyse de l'entreprise et de son environnement",
        "Analyse des objectifs commerciaux et marketing",
        "Identification des forces et des faiblesses",
        "Identification des opportunités de développement",
        "Analyse concurrentielle",
        "Construction de la stratégie marketing personnalisée",
        "Définition du plan d'action",
        "Sélection des indicateurs de performance",
      ],
    },
    monthly: {
      title: "Accompagnement marketing mensuel sur mesure",
      description:
        "Paiement récurrent correspondant au déploiement, au suivi et à l'optimisation de la stratégie marketing.",
      items: [
        "Déploiement de la stratégie marketing validée",
        "Mise en œuvre des actions prioritaires",
        "Suivi des objectifs",
        "Analyse des données marketing",
        "Suivi des KPI",
        "Reporting des performances",
        "Optimisation continue des actions",
        "Ajustement de la stratégie selon les résultats",
        "Identification de nouvelles opportunités de développement",
      ],
    },
    quoteNote:
      "Le périmètre du diagnostic correspond au niveau choisi parmi nos offres de diagnostic marketing. Les leviers mobilisés sont sélectionnés selon les résultats du diagnostic, et non imposés. Le montant final est établi sur devis personnalisé.",
    cta: "Personnaliser mon pack Business Growth",
    href: contactHref("Pack Business Growth"),
  },
];
