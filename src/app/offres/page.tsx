import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { ComparisonTable } from "@/components/ui/ComparisonTable";
import { OfferCardsGrid } from "@/components/ui/OfferCardsGrid";
import { PricingSection } from "@/components/home/PricingSection";
import { LocalGrowthSection } from "@/components/home/LocalGrowthSection";
import { ConversionSection } from "@/components/home/ConversionSection";
import { CustomSupportSection } from "@/components/home/CustomSupportSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import {
  aiPacks,
  comparisonRows,
  complementaryOffers,
  offerGuides,
  offersFaqItems,
  pricingBudgetNotice,
  pricingFeesNotice,
} from "@/content/offers";
import { marketingDiagnostics, webDiagnostics } from "@/content/diagnostics";
import { websiteOffers, websiteQuoteNote } from "@/content/websites";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";

const title = "Offres : diagnostic marketing et sites internet";
const description =
  "Toutes les offres Cyberattract et leurs tarifs : diagnostic marketing, diagnostic de site internet, création de sites internet, solutions digitales.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/offres" },
  openGraph: { title, description, url: "/offres" },
};

const categories = [
  { id: "diagnostic-marketing-offres", label: "Diagnostic et stratégie marketing" },
  { id: "diagnostic-web-offres", label: "Diagnostic de site internet" },
  { id: "creation-sites-offres", label: "Création de sites internet" },
  { id: "solutions-marketing-offres", label: "Solutions marketing et digitales" },
];

// Existing acquisition offers: same data as before, now rendered with the generic table.
const acquisitionColumns = ["Offre Pilote", "Offre Standard", "Offre Premium"];
const acquisitionRows = comparisonRows.map((row) => ({
  feature: row.feature,
  values: [row.pilote, row.standard, row.premium],
}));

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
        title="Toutes nos offres, clairement présentées."
        text="Diagnostic marketing, diagnostic de site internet, création de sites internet et solutions digitales : chaque offre précise son contenu et son tarif."
        breadcrumb={breadcrumb}
      />

      <nav aria-label="Catégories d'offres" className="bg-white pt-10">
        <Container>
          <ul className="flex flex-wrap gap-2.5">
            {categories.map((category, index) => (
              <li key={category.id}>
                <a
                  href={`#${category.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-black/80 transition-colors hover:border-orange hover:text-orange"
                >
                  <span className="font-heading text-xs font-semibold text-orange">{index + 1}</span>
                  {category.label}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      <section id="diagnostic-marketing-offres" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Catégorie 1"
            title="Diagnostic et stratégie marketing"
            text="Comprendre votre entreprise, votre marché et vos clients afin de construire une stratégie adaptée à vos objectifs."
          />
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

      <CustomSupportSection compact background="bg-[#F0F2F5]" />

      <section id="diagnostic-web-offres" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Catégorie 2"
            title="Diagnostic de site internet"
            text="Analyser votre site pour identifier ses points forts, ses freins et vos priorités d'amélioration."
          />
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

      <section id="creation-sites-offres" className="scroll-mt-24 bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Catégorie 3"
            title="Création de sites internet"
            text="Des sites adaptés aux objectifs commerciaux et marketing de votre entreprise."
          />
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

      <section id="solutions-marketing-offres" className="scroll-mt-24 bg-white pb-6 pt-20 sm:pb-8 sm:pt-28">
        <Container>
          <SectionHeading
            eyebrow="Catégorie 4"
            title="Solutions marketing et digitales"
            text="Des solutions complémentaires, proposées indépendamment ou à la suite d'un diagnostic."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {complementaryOffers.map((offer, index) => (
              <Reveal key={offer.id} delay={index * 0.06}>
                <div className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-white p-6 sm:p-7">
                  <h3 className="font-heading text-lg font-semibold">{offer.name}</h3>
                  <p className="font-heading text-xl font-semibold text-orange">{offer.price}</p>
                  <p className="flex-1 text-sm leading-relaxed text-steel">{offer.text}</p>
                  <Button href={offer.href} variant="secondary" className="w-full">
                    {offer.cta}
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <PricingSection />

      <section className="bg-[#F0F2F5] py-16 sm:py-20">
        <Container>
          <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-orange/25 bg-white p-6 sm:p-8">
            <p className="flex items-start gap-2.5 text-sm font-medium text-black sm:text-base">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
              {pricingBudgetNotice}
            </p>
            <p className="pl-[30px] text-sm text-steel">{pricingFeesNotice}</p>
          </div>
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Comparatif" title="Comparez les offres." />
          <p className="mt-2 text-xs text-steel sm:hidden">Faites glisser le tableau vers la droite pour tout voir →</p>
          <div className="mt-8">
            <ComparisonTable
              columns={acquisitionColumns}
              rows={acquisitionRows}
              highlightIndex={1}
              caption="Comparatif des offres d'acquisition"
            />
          </div>
        </Container>
      </section>

      <section className="bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Aide au choix" title="Quelle offre correspond à votre entreprise ?" align="center" className="mx-auto text-center" />

          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3">
            {offerGuides.map((guide, index) => (
              <Reveal key={guide.question} delay={index * 0.08}>
                <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-white p-6 text-center">
                  <p className="font-heading text-base font-semibold">{guide.question}</p>
                  <p className="mt-auto text-sm font-medium text-orange">{guide.answer}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Button href="/contact" size="lg">
              Demander un diagnostic
            </Button>
          </div>
        </Container>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Questions fréquentes" title="Les offres, en détail." />
          <div className="mt-10">
            <Accordion items={offersFaqItems} />
          </div>
        </Container>
      </section>

      <LocalGrowthSection />
      <ConversionSection />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Pôle 03" title="Packs IA & automatisation" text="Un aperçu des quatre packs. Le détail complet, avec les agents et les avertissements, est présenté sur la page dédiée." />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {aiPacks.map((pack, index) => (
              <Reveal key={pack.id} delay={index * 0.06}>
                <div className="flex h-full flex-col gap-4 rounded-2xl border border-border p-6">
                  <h3 className="font-heading text-lg font-semibold">{pack.name}</h3>
                  <div className="flex flex-col gap-0.5 text-sm">
                    <p className="text-steel">Setup : {pack.setup}</p>
                    <p className="text-steel">Suivi : {pack.fee}</p>
                  </div>
                  <p className="flex-1 text-sm leading-relaxed text-steel">{pack.promise}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Link
            href="/ia-automatisation"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-black hover:text-orange"
          >
            Voir le détail des packs IA
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
