import type { Metadata } from "next";
import Script from "next/script";
import { ArrowRight, Check, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { ProcessSteps } from "@/components/ui/ProcessSteps";
import { FinalCTA } from "@/components/home/FinalCTA";
import { accompagnement } from "@/content/accompagnement";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/jsonld";

const title = "Accompagnement marketing sur mesure";
const description =
  "Accompagnement marketing mensuel personnalisé : déploiement, suivi et optimisation de votre stratégie marketing à partir d'un diagnostic préalable.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/accompagnement-marketing" },
  openGraph: { title, description, url: "/accompagnement-marketing" },
};

export default function AccompagnementMarketingPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "Accompagnement marketing" },
  ];
  const { presentation, method, levers, how } = accompagnement;

  return (
    <>
      <Script
        id="accompagnement-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbJsonLd(breadcrumb),
            serviceJsonLd({
              name: "Accompagnement marketing sur mesure",
              description,
              url: "/accompagnement-marketing",
            }),
          ]),
        }}
      />

      <PageHero
        eyebrow={accompagnement.eyebrow}
        title={accompagnement.title}
        text={accompagnement.subtitle}
        breadcrumb={breadcrumb}
      />

      <section className="bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow={presentation.eyebrow} title={presentation.title} className="max-w-3xl" />
          <div className="mt-10 flex max-w-3xl flex-col gap-5 text-base leading-relaxed text-black/75 sm:text-lg">
            {presentation.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Container>
      </section>

      <section id="methodologie" className="scroll-mt-24 bg-dark py-20 text-white sm:py-28">
        <Container>
          <SectionHeading eyebrow={method.eyebrow} title={method.title} tone="light" />
          <ProcessSteps steps={method.steps} />
        </Container>
      </section>

      <section id="leviers" className="scroll-mt-24 bg-[#F0F2F5] py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow={levers.eyebrow} title={levers.title} text={levers.text} />
          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {levers.items.map((item, index) => (
              <li key={item}>
                <Reveal delay={(index % 3) * 0.06} className="h-full">
                  <div className="flex h-full items-start gap-3 rounded-2xl border border-border bg-white p-5 text-sm font-medium text-black/80">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange/10">
                      <Check className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
                    </span>
                    {item}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="fonctionnement" className="scroll-mt-24 bg-white py-20 sm:py-28">
        <Container>
          <SectionHeading eyebrow={how.eyebrow} title={how.title} text={how.text} />
          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {how.criteria.map((criterion, index) => (
              <li key={criterion}>
                <Reveal delay={(index % 4) * 0.06} className="h-full">
                  <div className="flex h-full items-start gap-3 rounded-2xl border border-border p-5 text-sm text-black/80">
                    <span className="font-heading text-sm font-semibold text-orange">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {criterion}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl border border-orange/25 bg-[#F7F8FA] p-6 text-sm leading-relaxed text-black/80">
            <p className="flex items-start gap-2.5 font-medium text-black">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
              {how.note}
            </p>
            <p className="pl-[26px]">{how.reserved}</p>
          </div>

          <div className="mt-10">
            <Button href={accompagnement.href} size="lg" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
              {accompagnement.cta}
            </Button>
          </div>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
