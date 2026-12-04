import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { OfferCardsGrid } from "@/components/ui/OfferCardsGrid";
import { CustomSupportSection } from "@/components/home/CustomSupportSection";
import { StrategyDeploymentSection } from "@/components/home/StrategyDeploymentSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import { offersFaqItems } from "@/content/offers";
import { marketingDiagnostics, webDiagnostics } from "@/content/diagnostics";
import { websiteOffers, websiteQuoteNote } from "@/content/websites";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";

const title = "Offres : diagnostic, sites internet et solutions sur mesure";
const description =
  "Nos offres structurées (diagnostic marketing, diagnostic de site internet, création de sites internet) et nos offres personnalisées sur devis.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/offres" },
  openGraph: { title, description, url: "/offres" },
};

const parts = [
  { id: "offres-structurees", label: "Nos offres structurées" },
  { id: "offres-personnalisees", label: "Nos offres personnalisées" },
];

export default function OffresPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "Offres" },
  ];

  return (
    <>
      <Script
        id="offres-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd(breadcrumb), faqJsonLd(offersFaqItems)]),
        }}
      />

      <PageHero
        eyebrow="Nos offres"
        title="Des offres structurées et des solutions sur mesure."
        text="Des diagnostics et des créations de sites internet détaillés et tarifés, et des prestations entièrement personnalisées construites à partir des résultats de votre diagnostic."
        breadcrumb={breadcrumb}
      />

      <nav aria-label="Parties de la page" className="bg-white pt-10">
        <Container>
          <ul className="flex flex-wrap gap-2.5">
            {parts.map((part, index) => (
              <li key={part.id}>
                <a
                  href={`#${part.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-black/80 transition-colors hover:border-orange hover:text-orange"
                >
                  <span className="font-heading text-xs font-semibold text-orange">{index + 1}</span>
                  {part.label}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* Partie 1 — Nos offres structurées                                    */}
      {/* ------------------------------------------------------------------ */}
      <section id="offres-structurees" className="scroll-mt-24 bg-white pb-2 pt-16 sm:pt-20">
        <Container>
          <SectionHeading
            eyebrow="Partie 1"
            title="Nos offres structurées"
            text="Trois catégories d'offres dont le contenu, les livrables et le tarif sont présentés en détail."
          />
        </Container>
      </section>

      <section id="diagnostic-marketing-offres" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <Container>
          <h3 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Diagnostic marketing</h3>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-steel">
            Comprendre votre entreprise, votre marché et vos clients afin de construire une stratégie adaptée à vos
            objectifs.
          </p>
          <OfferCardsGrid offers={marketingDiagnostics} detailHref="/diagnostic-marketing#offres-diagnostic" />
          <div className="mt-8">
            <Button
              href="/diagnostic-marketing#offres-diagnostic"
              variant="secondary"
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Comparer les diagnostics marketing en détail
            </Button>
          </div>
        </Container>
      </section>

      <section id="diagnostic-web-offres" className="scroll-mt-24 bg-[#F0F2F5] py-16 sm:py-20">
        <Container>
          <h3 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Diagnostic de site internet</h3>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-steel">
            Analyser votre site pour identifier ses points forts, ses freins et vos priorités d&apos;amélioration.
          </p>
          <OfferCardsGrid offers={webDiagnostics} detailHref="/diagnostic-site-internet#offres-diagnostic-web" />
          <div className="mt-8">
            <Button
              href="/diagnostic-site-internet#offres-diagnostic-web"
              variant="secondary"
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Comparer les diagnostics web en détail
            </Button>
          </div>
        </Container>
      </section>

      <section id="creation-sites-offres" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <Container>
          <h3 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Création de sites internet</h3>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-steel">
            Des sites adaptés aux objectifs commerciaux et marketing de votre entreprise.
          </p>
          <OfferCardsGrid offers={websiteOffers} />
          <p className="mt-8 flex max-w-3xl items-start gap-2.5 text-sm leading-relaxed text-steel">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            <span>
              {websiteQuoteNote}{" "}
              <Link href="/sites-internet" className="font-medium text-black underline underline-offset-2 hover:text-orange">
                Voir la page création de sites internet
              </Link>
              .
            </span>
          </p>
        </Container>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Partie 2 — Nos offres personnalisées                                 */}
      {/* ------------------------------------------------------------------ */}
      <section id="offres-personnalisees" className="scroll-mt-24 bg-[#F0F2F5] pt-16 sm:pt-20">
        <Container>
          <SectionHeading
            eyebrow="Partie 2"
            title="Nos offres personnalisées"
            text="Deux prestations entièrement personnalisées, établies sur devis : le déploiement de la stratégie marketing et l'accompagnement marketing sur mesure. Aucun pack et aucun tarif prédéfini."
          />
        </Container>
      </section>

      <StrategyDeploymentSection heading="offer" id="deploiement-strategie-marketing" />

      <CustomSupportSection compact background="bg-[#F0F2F5]" id="accompagnement-sur-mesure" />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Questions fréquentes" title="Les offres, en détail." />
          <div className="mt-10">
            <Accordion items={offersFaqItems} />
          </div>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
