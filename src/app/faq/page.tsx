import type { Metadata } from "next";
import Script from "next/script";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { FaqExplorer } from "@/components/faq/FaqExplorer";
import { allFaqItems, faqCategories, faqPage } from "@/content/faq";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";

const title = "FAQ : questions fréquentes sur nos services";
const description =
  "Réponses aux questions fréquentes sur Cyber Attract : diagnostic marketing, diagnostic et création de sites internet, accompagnement marketing, packs phares et tarifs.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: { title, description, url: "/faq" },
};

export default function FaqPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "FAQ" },
  ];

  return (
    <>
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd(breadcrumb), faqJsonLd(allFaqItems)]),
        }}
      />

      <PageHero eyebrow="FAQ" title={faqPage.title} text={faqPage.subtitle} breadcrumb={breadcrumb} />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <FaqExplorer categories={faqCategories} />
        </Container>
      </section>

      <section className="bg-[#F0F2F5] py-14 sm:py-16">
        <Container className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex max-w-2xl flex-col gap-2">
            <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">{faqPage.cta.title}</h2>
            <p className="text-base leading-relaxed text-steel">{faqPage.cta.text}</p>
          </div>
          <Button href={faqPage.cta.href} size="lg" className="shrink-0">
            {faqPage.cta.button}
          </Button>
        </Container>
      </section>
    </>
  );
}
