import type { Metadata } from "next";
import Script from "next/script";
import { Check, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { OfferCardsGrid } from "@/components/ui/OfferCardsGrid";
import { ComparisonTable } from "@/components/ui/ComparisonTable";
import { ProcessSteps } from "@/components/ui/ProcessSteps";
import { CustomSupportSection } from "@/components/home/CustomSupportSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import {
  diagnosticBenefits,
  diagnosticNotice,
  marketingComparisonRows,
  marketingDiagnosticColumns,
  marketingDiagnostics,
} from "@/content/diagnostics";
import { methodSteps } from "@/content/services";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/jsonld";

const title = "Diagnostic marketing et conseil en stratégie";
const description =
  "Diagnostic marketing Express, Stratégique ou Premium : étude de marché, analyse concurrentielle, audit marketing et plan d'action.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/diagnostic-marketing" },
  openGraph: { title, description, url: "/diagnostic-marketing" },
};

export default function DiagnosticMarketingPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "Diagnostic et stratégie marketing" },
  ];

  return (
    <>
      <Script
        id="diagnostic-marketing-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbJsonLd(breadcrumb),
            serviceJsonLd({
              name: "Diagnostic et conseil en stratégie marketing",
              description,
              url: "/diagnostic-marketing",
            }),
          ]),
        }}
      />

      <PageHero
        eyebrow="Diagnostic et stratégie marketing"
        title="Prenez les bonnes décisions pour développer votre entreprise."
        text="Nos diagnostics marketing permettent de comprendre votre situation actuelle, d'identifier vos problématiques et de déterminer les actions les plus pertinentes pour atteindre vos objectifs."
        breadcrumb={breadcrumb}
      />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Pourquoi un diagnostic marketing ?"
            title="Comprendre avant d'agir, pour développer votre entreprise."
            text="Un diagnostic marketing, ou audit marketing, est la première étape d'une stratégie de développement adaptée à votre entreprise."
          />
          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {diagnosticBenefits.map((benefit, index) => (
              <li key={benefit}>
                <Reveal delay={index * 0.05} className="h-full">
                  <div className="flex h-full items-start gap-3 rounded-2xl border border-border p-5 text-sm text-black/80">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange/10">
                      <Check className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
                    </span>
                    {benefit}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="offres-diagnostic" className="scroll-mt-24 bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Nos diagnostics marketing"
            title="Trois diagnostics, selon vos ambitions."
            align="center"
            className="mx-auto text-center"
          />

          <OfferCardsGrid offers={marketingDiagnostics} />

          <div className="mx-auto mt-10 flex max-w-3xl items-start gap-2.5 rounded-2xl border border-orange/25 bg-white p-5 text-sm leading-relaxed text-black/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            <p>{diagnosticNotice}</p>
          </div>

          <div className="mt-20">
            <SectionHeading eyebrow="Comparatif" title="Comparez les diagnostics." />
            <p className="mt-2 text-xs text-steel sm:hidden">Faites glisser le tableau vers la droite pour tout voir →</p>
            <div className="mt-8">
              <ComparisonTable
                columns={marketingDiagnosticColumns}
                rows={marketingComparisonRows}
                highlightIndex={1}
                firstColumnLabel="Critère"
                caption="Comparatif des diagnostics marketing"
              />
            </div>
          </div>
        </Container>
      </section>

      <CustomSupportSection id="accompagnement-sur-mesure" />

      <section className="bg-dark py-20 text-white sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Notre démarche"
            title="De la définition des objectifs à l'optimisation."
            tone="light"
          />
          <ProcessSteps steps={methodSteps} />
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
