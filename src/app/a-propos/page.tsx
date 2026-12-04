import type { Metadata } from "next";
import Script from "next/script";
import { Compass, Crosshair, Gauge, ListChecks, RefreshCw, Timer } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { FinalCTA } from "@/components/home/FinalCTA";
import { breadcrumbJsonLd } from "@/lib/jsonld";

const title = "À propos";
const description =
  "Cyberattract est une agence de conseil en stratégie marketing et de création de sites internet pour les TPE et PME, quel que soit leur secteur d'activité.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/a-propos" },
  openGraph: { title, description, url: "/a-propos" },
};

const values = [
  { icon: Crosshair, title: "Clarté", text: "Des offres et des solutions présentées sans jargon, pour identifier rapidement ce qui répond à vos besoins." },
  { icon: Compass, title: "Stratégie sur-mesure", text: "Une approche adaptée au secteur, au marché, au panier moyen et à la zone commerciale de chaque entreprise." },
  { icon: Gauge, title: "Mesure", text: "Des actions suivies à partir d'indicateurs concrets, sans promesses en l'air." },
  { icon: ListChecks, title: "Diagnostic", text: "Comprendre la situation de l'entreprise avant de proposer la moindre solution." },
  { icon: Timer, title: "Réactivité", text: "Des ajustements réguliers plutôt qu'un pilotage automatique figé." },
  { icon: RefreshCw, title: "Amélioration continue", text: "Des actions ajustées à mesure que les résultats sont mesurés." },
];

export default function AProposPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "À propos" },
  ];

  return (
    <>
      <Script
        id="apropos-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumb)) }}
      />

      <PageHero
        eyebrow="À propos"
        title="Une agence de conseil en stratégie marketing et de création de sites internet."
        breadcrumb={breadcrumb}
      />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <Reveal>
            <p className="max-w-3xl text-lg leading-relaxed text-black/85 sm:text-xl">
              Cyberattract est une agence spécialisée dans le conseil en stratégie marketing, le
              diagnostic marketing, le développement des entreprises et la création de sites
              internet. Nous accompagnons les TPE, PME et entreprises de services, quel que soit
              leur secteur d&apos;activité, en identifiant leurs problématiques, leurs forces, leurs
              faiblesses et leurs opportunités de développement, puis en proposant les solutions
              les plus pertinentes.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Nos valeurs" title="Ce qui guide notre travail au quotidien." />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.05}>
                  <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-white p-6">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-orange/10">
                      <Icon className="h-5 w-5 text-orange" aria-hidden="true" />
                    </span>
                    <h2 className="font-heading text-lg font-semibold">{value.title}</h2>
                    <p className="text-sm leading-relaxed text-steel">{value.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
