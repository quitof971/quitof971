import { contactHref } from "@/lib/contact";

/**
 * Page FAQ : toutes les questions fréquentes du site sont centralisées ici.
 * Les réponses s'appuient exclusivement sur les offres et informations du site.
 */
export type FaqLink = { label: string; href: string };

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  links?: FaqLink[];
};

export type FaqCategory = {
  id: string;
  title: string;
  items: FaqItem[];
};

export const faqPage = {
  title: "Questions fréquentes",
  subtitle:
    "Retrouvez les réponses aux questions les plus fréquentes concernant nos services, notre méthodologie et nos accompagnements marketing.",
  cta: {
    title: "Vous n'avez pas trouvé la réponse à votre question ?",
    text: "Échangeons ensemble sur vos besoins et identifions les solutions les plus adaptées à votre entreprise.",
    button: "Nous contacter",
    href: "/contact",
  },
};

export const faqCategories: FaqCategory[] = [
  {
    id: "cyber-attract",
    title: "Cyber Attract",
    items: [
      {
        id: "qu-est-ce-que-cyber-attract",
        question: "Qu'est-ce que Cyber Attract ?",
        answer:
          "Cyber Attract est une agence de marketing stratégique et digital qui accompagne les entreprises dans l'analyse de leur activité, la construction de stratégies personnalisées et le déploiement de solutions adaptées à leurs objectifs.",
        links: [{ label: "À propos de Cyber Attract", href: "/a-propos" }],
      },
      {
        id: "types-d-entreprises",
        question: "À quels types d'entreprises s'adressent vos services ?",
        answer:
          "Nos services s'adressent aux entreprises de différents secteurs d'activité, en B2B comme en B2C, souhaitant structurer leur marketing, développer leur activité ou améliorer leurs performances.",
      },
      {
        id: "methodologie",
        question: "Quelle est votre méthodologie ?",
        answer:
          "Notre approche repose sur la définition des objectifs, le diagnostic, l'analyse stratégique, la sélection des solutions les plus pertinentes, leur déploiement et l'optimisation continue des performances.",
        links: [{ label: "Découvrir notre méthode", href: "/#methode" }],
      },
    ],
  },
  {
    id: "diagnostic-marketing",
    title: "Diagnostic marketing stratégique",
    items: [
      {
        id: "qu-est-ce-qu-un-diagnostic-marketing",
        question: "Qu'est-ce qu'un diagnostic marketing stratégique ?",
        answer:
          "Un diagnostic marketing stratégique analyse votre entreprise, votre marché, vos clients et vos concurrents afin d'identifier vos forces, vos faiblesses et vos opportunités de développement. Il débouche sur des recommandations concrètes et un plan d'action.",
        links: [{ label: "Nos diagnostics marketing", href: "/diagnostic-marketing" }],
      },
      {
        id: "niveaux-de-diagnostic",
        question: "Quelle est la différence entre les différents niveaux de diagnostic ?",
        answer:
          "Le diagnostic Express identifie rapidement vos principaux axes d'amélioration et propose un plan d'action sur 30 jours. Le diagnostic Stratégique, recommandé pour structurer votre marketing, ajoute notamment l'étude de marché, les buyer personas, l'analyse SWOT et une stratégie personnalisée avec un plan d'action sur 30, 60 et 90 jours. Le diagnostic Premium approfondit l'analyse (modèle économique, secteur, scénarios stratégiques) avec un plan d'action sur 6 à 12 mois. Les tarifs et le comparatif détaillé figurent sur la page dédiée.",
        links: [{ label: "Comparer les diagnostics", href: "/diagnostic-marketing#offres-diagnostic" }],
      },
      {
        id: "informations-a-fournir",
        question: "Quelles informations dois-je fournir pour réaliser mon diagnostic ?",
        answer:
          "Les informations dépendent du niveau choisi. Elles portent sur votre activité, vos objectifs, vos clients, votre marché et les données marketing dont vous disposez (site internet, indicateurs de performance). Les analyses s'appuient sur les données disponibles. Nous vous précisons les éléments à transmettre après votre demande.",
        links: [
          { label: "Demander un diagnostic", href: contactHref("Diagnostic marketing stratégique") },
        ],
      },
      {
        id: "documents-recus",
        question: "Quels documents vais-je recevoir à la fin du diagnostic ?",
        answer:
          "Selon le niveau : un rapport synthétique de 5 à 8 pages avec la liste des actions prioritaires (Express) ; un rapport stratégique de 15 à 25 pages avec une stratégie marketing personnalisée, un plan d'action hiérarchisé, des recommandations budgétaires et des indicateurs de performance (Stratégique) ; un rapport complet de 30 à 60 pages avec une stratégie approfondie, une feuille de route, un plan d'action détaillé, des recommandations budgétaires et un tableau de suivi des performances (Premium).",
      },
      {
        id: "diagnostic-vs-strategie",
        question: "Quelle est la différence entre un diagnostic et une stratégie marketing ?",
        answer:
          "Le diagnostic permet de comprendre la situation de l'entreprise : son marché, ses clients, ses forces et ses faiblesses. La stratégie détermine les solutions à mettre en œuvre pour atteindre ses objectifs. Le diagnostic est la base sur laquelle la stratégie est construite.",
      },
      {
        id: "diagnostic-sans-accompagnement",
        question: "Puis-je acheter un diagnostic sans souscrire à un accompagnement ?",
        answer:
          "Oui. Chaque diagnostic peut être souscrit seul, sans abonnement ni pack. L'accompagnement marketing mensuel est une prestation distincte, accessible aux entreprises ayant réalisé un diagnostic marketing auprès de notre agence et validé leur stratégie.",
        links: [{ label: "L'accompagnement marketing", href: "/accompagnement-marketing" }],
      },
      {
        id: "mettre-en-oeuvre-soi-meme",
        question: "Puis-je mettre en œuvre les recommandations moi-même ?",
        answer:
          "Oui. Les recommandations et le plan d'action vous permettent d'agir par vous-même ou avec les prestataires de votre choix. La mise en œuvre par Cyber Attract constitue une prestation distincte du diagnostic, sauf mention contraire dans une offre.",
      },
    ],
  },
  {
    id: "web",
    title: "Diagnostic Web et création de sites internet",
    items: [
      {
        id: "qu-est-ce-qu-un-diagnostic-web",
        question: "Qu'est-ce qu'un diagnostic Web ?",
        answer:
          "Un diagnostic Web est une analyse de votre site internet : design, navigation, compatibilité mobile, contenus, référencement naturel, vitesse et appels à l'action. Selon le niveau (Express, Complet ou Premium), il peut aller jusqu'à l'analyse de l'expérience utilisateur, des conversions et des performances techniques, avec des recommandations et, selon le niveau, un plan d'action.",
        links: [{ label: "Nos diagnostics de site internet", href: "/diagnostic-site-internet" }],
      },
      {
        id: "diagnostic-web-vs-marketing",
        question: "Quelle est la différence entre un diagnostic Web et un diagnostic marketing stratégique ?",
        answer:
          "Le diagnostic Web porte sur votre site internet : son design, sa navigation, son référencement et ses conversions. Le diagnostic marketing stratégique porte sur l'ensemble de votre entreprise : votre marché, vos clients, vos concurrents et votre stratégie de développement. Le premier identifie ce qu'il faut améliorer sur votre site ; le second détermine les actions à mener pour atteindre vos objectifs.",
      },
      {
        id: "creation-seule",
        question: "Puis-je commander uniquement la création d'un site internet ?",
        answer:
          "Oui. La création d'un site internet peut être souscrite seule, sans diagnostic, sans abonnement et sans pack. Nos offres débutent à 490 € pour une landing page, 990 € pour un site vitrine et 1 690 € pour un site stratégique. Les fonctionnalités spécifiques, les sites e-commerce et les projets complexes font l'objet d'un devis personnalisé. Le délai dépend de la taille du projet, des fonctionnalités et de la disponibilité des contenus : un calendrier précis est communiqué après l'analyse de vos besoins.",
        links: [{ label: "Créer mon site internet", href: "/sites-internet#offres-sites" }],
      },
      {
        id: "refonte",
        question: "Pouvez-vous refondre un site internet existant ?",
        answer:
          "Oui, nous créons et refondons des sites internet. Pour une refonte, un diagnostic Web permet d'identifier ce qu'il faut améliorer avant de définir le projet. Décrivez-nous votre site actuel dans votre demande.",
        links: [
          {
            label: "Demander une refonte",
            href: contactHref("Création de site internet", "Refonte de site internet"),
          },
        ],
      },
      {
        id: "mobiles-et-tablettes",
        question: "Les sites internet sont-ils adaptés aux mobiles et aux tablettes ?",
        answer:
          "Oui. Nos sites sont conçus pour s'afficher correctement sur ordinateurs, tablettes et mobiles.",
      },
      {
        id: "referencement-inclus",
        question: "Le référencement naturel est-il inclus dans la création du site ?",
        answer:
          "Les bonnes pratiques de référencement naturel sont intégrées à la structure du site : SEO de base pour la Landing Page, référencement naturel de base pour le Site Vitrine et optimisation SEO pour le Site Stratégique. Un suivi du référencement dans la durée peut être intégré à un accompagnement mensuel sur mesure, comme dans le Pack Web Performance.",
        links: [{ label: "Pack Web Performance", href: "/#pack-web-performance" }],
      },
      {
        id: "maintenance",
        question: "Proposez-vous la maintenance et l'entretien des sites internet ?",
        answer:
          "Oui. L'hébergement et la maintenance peuvent être pris en charge par nos soins ou laissés à votre convenance, selon ce qui est défini ensemble au moment du projet. Après la mise en ligne, nous pouvons vous former à la mise à jour de certains contenus ou prendre en charge les modifications. La maintenance et l'entretien font aussi partie de l'accompagnement mensuel du Pack Web Performance.",
      },
      {
        id: "nom-de-domaine",
        question: "Puis-je conserver mon nom de domaine actuel ?",
        answer:
          "Le nom de domaine et l'hébergement font partie des éléments définis ensemble au moment du projet. Indiquez-nous votre nom de domaine actuel dans votre demande afin que nous étudiions la meilleure solution pour votre site.",
        links: [{ label: "Nous contacter", href: contactHref("Création de site internet") }],
      },
      {
        id: "b2b-b2c",
        question: "Pouvez-vous créer un site adapté à une clientèle B2B et B2C ?",
        answer:
          "Oui. Nos sites sont conçus à partir de vos objectifs et de votre clientèle cible, qu'elle soit professionnelle (B2B) ou particulière (B2C). Le Site Internet Stratégique inclut notamment l'analyse de vos objectifs marketing et de votre clientèle cible.",
      },
    ],
  },
  {
    id: "accompagnement",
    title: "Accompagnement marketing",
    items: [
      {
        id: "accompagnement-en-quoi-consiste",
        question: "En quoi consiste l'accompagnement marketing sur mesure ?",
        answer:
          "C'est un abonnement mensuel entièrement personnalisé, destiné à mettre en œuvre, suivre et optimiser votre stratégie marketing. Il repose sur les résultats du diagnostic et sur les priorités de l'entreprise : aucune formule n'est prédéfinie.",
        links: [{ label: "L'accompagnement marketing", href: "/accompagnement-marketing" }],
      },
      {
        id: "pourquoi-un-diagnostic-avant",
        question: "Pourquoi réaliser un diagnostic avant de souscrire à un accompagnement marketing ?",
        answer:
          "Parce que les actions ne sont pas prédéfinies : elles sont sélectionnées selon les résultats du diagnostic. Celui-ci permet d'identifier vos forces, vos faiblesses, vos opportunités et vos priorités, puis de construire et valider une stratégie. L'accompagnement est donc exclusivement accessible aux entreprises ayant réalisé un diagnostic marketing auprès de notre agence et validé leur stratégie.",
        links: [{ label: "Nos diagnostics marketing", href: "/diagnostic-marketing#offres-diagnostic" }],
      },
      {
        id: "actions-possibles",
        question: "Quelles actions marketing pouvez-vous mettre en place ?",
        answer:
          "Selon les besoins identifiés, les actions peuvent notamment concerner le référencement naturel, la publicité digitale, l'acquisition de clients, la fidélisation, le développement commercial, l'optimisation des conversions ou l'analyse des données. Ces leviers sont mobilisables selon les besoins : ils ne sont pas systématiquement inclus dans chaque accompagnement.",
      },
      {
        id: "selection-des-solutions",
        question: "Comment sélectionnez-vous les solutions marketing les plus adaptées ?",
        answer:
          "À partir des résultats du diagnostic, nous comparons les solutions possibles et retenons les plus pertinentes selon vos objectifs, votre marché, vos ressources et votre budget. Le plan d'action est ensuite validé avec vous avant son déploiement.",
      },
      {
        id: "mesure-des-performances",
        question: "Comment mesurez-vous les performances des actions marketing ?",
        answer:
          "Nous définissons des indicateurs de performance (KPI) adaptés à vos objectifs, nous suivons les résultats à partir des données disponibles et nous vous remettons un reporting. Les actions sont ensuite ajustées en fonction des performances observées.",
      },
      {
        id: "strategie-evolutive",
        question: "La stratégie peut-elle évoluer au cours de l'accompagnement ?",
        answer:
          "Oui. La stratégie est ajustée en fonction des résultats mesurés, de l'évolution de vos objectifs et des nouvelles opportunités de développement identifiées.",
      },
      {
        id: "prix-accompagnement",
        question: "Comment est calculé le prix de l'accompagnement mensuel ?",
        answer:
          "Le prix est établi sur devis personnalisé, en fonction des résultats du diagnostic, des objectifs de l'entreprise, de la stratégie retenue, des ressources disponibles, du budget du client, des actions à mettre en œuvre et des indicateurs de performance à suivre. Il n'existe ni formule prédéfinie ni tarif standard.",
        links: [
          { label: "Construire mon accompagnement", href: contactHref("Accompagnement marketing sur mesure") },
        ],
      },
    ],
  },
  {
    id: "packs",
    title: "Nos packs phares",
    items: [
      {
        id: "difference-entre-les-packs",
        question: "Quelle est la différence entre le pack Web Performance et le pack Business Growth ?",
        answer:
          "Le pack Web Performance est principalement orienté vers la création, le développement et l'optimisation de la présence digitale de l'entreprise. Le pack Business Growth repose sur une approche marketing stratégique plus globale, destinée à accompagner le développement de l'entreprise.",
        links: [{ label: "Découvrir nos packs phares", href: "/#packs-phares" }],
      },
      {
        id: "remise-de-20",
        question: "Comment fonctionne la remise de 20 % ?",
        answer:
          "La remise correspond à une réduction de 20 % sur les honoraires des prestations équivalentes souscrites séparément, dans le cadre d'un pack complet. Elle s'applique aux prestations initiales comme à l'accompagnement mensuel, mais pas aux budgets publicitaires, aux licences ni aux frais de prestataires externes.",
      },
      {
        id: "facturation-des-packs",
        question: "Comment fonctionne la facturation des packs ?",
        answer:
          "Les packs comprennent un investissement initial correspondant aux prestations ponctuelles, puis un abonnement mensuel correspondant à l'accompagnement personnalisé. Les montants définitifs sont établis sur devis personnalisé.",
      },
      {
        id: "personnaliser-son-pack",
        question: "Puis-je personnaliser mon pack ?",
        answer:
          "Oui. Le périmètre des prestations est défini en fonction des besoins, des objectifs et des ressources de chaque entreprise.",
        links: [
          { label: "Personnaliser le pack Web Performance", href: contactHref("Pack Web Performance") },
          { label: "Personnaliser le pack Business Growth", href: contactHref("Pack Business Growth") },
        ],
      },
      {
        id: "budgets-publicitaires",
        question: "Les budgets publicitaires sont-ils inclus dans les packs ?",
        answer:
          "Les éventuels budgets publicitaires et frais externes sont distingués des honoraires de Cyber Attract et précisés dans le devis personnalisé.",
      },
    ],
  },
  {
    id: "tarifs",
    title: "Tarifs et conditions commerciales",
    items: [
      {
        id: "obtenir-un-devis",
        question: "Comment obtenir un devis personnalisé ?",
        answer:
          "Décrivez votre projet via le formulaire de contact en sélectionnant le service qui vous intéresse. Nous étudions votre demande et vous faisons une proposition adaptée à vos besoins.",
        links: [{ label: "Demander un devis", href: "/contact" }],
      },
      {
        id: "determination-des-tarifs",
        question: "Comment sont déterminés les tarifs ?",
        answer:
          "Les tarifs des diagnostics marketing, des diagnostics de site internet et des offres de création de sites internet sont indiqués sur leurs pages. L'accompagnement marketing et les packs phares sont établis sur devis personnalisé, selon vos objectifs, le périmètre des prestations et les ressources de votre entreprise.",
      },
      {
        id: "sans-abonnement",
        question: "Proposez-vous des prestations sans abonnement ?",
        answer:
          "Oui. Les diagnostics et la création de sites internet peuvent être souscrits individuellement, sans abonnement et sans pack. L'abonnement mensuel concerne uniquement l'accompagnement marketing et les packs phares.",
      },
      {
        id: "paiement",
        question: "Comment se déroule le paiement des prestations ?",
        answer:
          "Les modalités de paiement sont précisées dans le devis ou le contrat. Pour les packs, le paiement distingue l'investissement initial, correspondant aux prestations ponctuelles, et l'abonnement mensuel, correspondant à l'accompagnement.",
      },
      {
        id: "garantie-de-resultats",
        question: "Garantissez-vous des résultats marketing ?",
        answer:
          "Non. Cyber Attract construit ses recommandations à partir des données disponibles et optimise les actions en fonction des performances observées, mais ne garantit ni chiffre d'affaires, ni volume de clients, ni résultat commercial déterminé.",
      },
    ],
  },
];

/** Flat list used for structured data. */
export const allFaqItems: FaqItem[] = faqCategories.flatMap((category) => category.items);
