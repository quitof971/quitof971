import type { Metadata } from "next";
import Script from "next/script";
import { Hero } from "@/components/home/Hero";
import { ExpertiseMarquee } from "@/components/home/ExpertiseMarquee";
import { ApproachSection } from "@/components/home/ApproachSection";
import { ExpertisesSection } from "@/components/home/ExpertisesSection";
import { PacksSection } from "@/components/home/PacksSection";
import { MethodSection } from "@/components/home/MethodSection";
import { FAQSection } from "@/components/home/FAQSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import { faqItems } from "@/content/faq";
import { site } from "@/content/site";
import { faqJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: site.seo.titleDefault,
  description: site.seo.descriptionDefault,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqItems)) }}
      />
      <Hero />
      <ExpertiseMarquee />
      <ApproachSection />
      <ExpertisesSection />
      <PacksSection />
      <MethodSection />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
