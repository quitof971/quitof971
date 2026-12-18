import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ExpertiseMarquee } from "@/components/home/ExpertiseMarquee";
import { ApproachSection } from "@/components/home/ApproachSection";
import { ExpertisesSection } from "@/components/home/ExpertisesSection";
import { PacksSection } from "@/components/home/PacksSection";
import { MethodSection } from "@/components/home/MethodSection";
import { FinalCTA } from "@/components/home/FinalCTA";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: site.seo.titleDefault,
  description: site.seo.descriptionDefault,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ExpertiseMarquee />
      <ApproachSection />
      <ExpertisesSection />
      <PacksSection />
      <MethodSection />
      <FinalCTA />
    </>
  );
}
