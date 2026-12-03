import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { OfferCardsGrid } from "@/components/ui/OfferCardsGrid";
import { ComparisonTable } from "@/components/ui/ComparisonTable";
import { FinalCTA } from "@/components/home/FinalCTA";
import {
  webComparisonRows,
  webDiagnosticColumns,
  webDiagnosticNotice,
  webDiagnostics,
} from "@/content/diagnostics";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/jsonld";

const title = "Audit de site internet : diagnostic web";
const description =
  "Audit de site internet : design, navigation, mobile, SEO, vitesse et conversions. Trois diagnostics web pour définir vos priorités.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/diagnostic-site-internet" },
  openGraph: { title, description, url: "/diagnostic-site-internet" },
};

export default function DiagnosticSiteInternetPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "Diagnostic de site internet" },
  ];

  return (
    <>
      <Script
        id="diagnostic-site-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbJsonLd(breadcrumb),
            serviceJsonLd({
              name: "Diagnostic et audit de site internet",
              description,
              url: "/diagnostic-site-internet",
            }),
          ]),
        }}
      />

      <PageHero
        eyebrow="Diagnostic de site internet"
        title="Identifiez ce qui peut être amélioré sur votre site internet."
        text="Design, navigation, mobile, référencement naturel, vitesse, conversions : un audit de site internet pour définir vos priorités d'amélioration."
        breadcrumb={breadcrumb}
      />

      <section id="offres-diagnostic-web" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading
            eyebrow="Nos diagnostics web"
            title="Trois diagnostics, selon la profondeur d'analyse souhaitée."
            align="center"
            className="mx-auto text-center"
          />

          <OfferCardsGrid offers={webDiagnostics} />

          <div className="mx-auto mt-10 flex max-w-3xl items-start gap-2.5 rounded-2xl border border-orange/25 bg-[#F7F8FA] p-5 text-sm leading-relaxed text-black/80">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            <p>{webDiagnosticNotice}</p>
          </div>
        </Container>
      </section>

      <section className="bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow="Comparatif" title="Comparez les diagnostics web." />
          <p className="mt-2 text-xs text-steel sm:hidden">Faites glisser le tableau vers la droite pour tout voir →</p>
          <div className="mt-8">
            <ComparisonTable
              columns={webDiagnosticColumns}
              rows={webComparisonRows}
              highlightIndex={1}
              firstColumnLabel="Critère"
              caption="Comparatif des diagnostics de site internet"
            />
          </div>

          <p className="mt-8 text-sm text-steel">
            Vous souhaitez ensuite créer ou refondre votre site ? Découvrez notre{" "}
            <Link href="/sites-internet" className="font-medium text-black underline underline-offset-2 hover:text-orange">
              création de sites internet
            </Link>{" "}
            ou, pour une réflexion plus large, nos{" "}
            <Link
              href="/diagnostic-marketing"
              className="font-medium text-black underline underline-offset-2 hover:text-orange"
            >
              diagnostics marketing
            </Link>
            .
          </p>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
