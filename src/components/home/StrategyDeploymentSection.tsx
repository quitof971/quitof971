import { ArrowRight, BarChart3, Bot, Check, Megaphone, TrendingUp, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { TiltCard } from "@/components/ui/TiltCard";
import { leverFamilies, strategyDeployment } from "@/content/solutions";
import { contactHref } from "@/lib/contact";

const icons: Record<string, LucideIcon> = {
  "acquisition-visibilite": Megaphone,
  "developpement-marketing-commercial": TrendingUp,
  "intelligence-artificielle": Bot,
  "analyse-optimisation": BarChart3,
};

/**
 * "Déploiement de la stratégie marketing": a custom, quote-only service. The
 * tools (Google Ads, SEO, CRM, AI…) are shown as levers, never as standalone offers.
 */
export function StrategyDeploymentSection({
  id = "deploiement-strategie-marketing",
  background = "bg-[#F0F2F5]",
  heading = "section",
}: {
  id?: string;
  background?: string;
  /** "section": page-level heading (home). "offer": h3 under an existing part heading. */
  heading?: "section" | "offer";
}) {
  return (
    <section id={id} className={`${background} scroll-mt-24 py-16 sm:py-24`}>
      <Container>
        {heading === "section" ? (
          <SectionHeading
            eyebrow={strategyDeployment.eyebrow}
            title={strategyDeployment.title}
            text={strategyDeployment.text}
          />
        ) : (
          <div className="flex max-w-3xl flex-col gap-3">
            <Badge className="w-fit">{strategyDeployment.badge}</Badge>
            <h3 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {strategyDeployment.eyebrow}
            </h3>
            <p className="text-base leading-relaxed text-steel">{strategyDeployment.text}</p>
          </div>
        )}

        <div className="mt-12 flex flex-col gap-2">
          <h3 className="font-heading text-lg font-semibold">{strategyDeployment.leversTitle}</h3>
          <p className="max-w-3xl text-sm leading-relaxed text-steel">{strategyDeployment.leversText}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {leverFamilies.map((family, index) => {
            const Icon = icons[family.id] ?? Megaphone;
            return (
              <Reveal key={family.id} delay={index * 0.08} className="h-full">
                <TiltCard className="flex h-full flex-col gap-5 rounded-2xl border border-border bg-white p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange/10">
                      <Icon className="h-5 w-5 text-orange" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h4 className="font-heading text-xl font-semibold">{family.name}</h4>
                      <p className="text-sm leading-relaxed text-steel">{family.intro}</p>
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-border pt-5 sm:grid-cols-2">
                    {family.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-black/80">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-start gap-5 rounded-2xl border border-orange/25 bg-white p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl text-sm font-medium leading-relaxed text-black/80 sm:text-base">
            {strategyDeployment.note}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              href={contactHref("Déploiement de la stratégie marketing")}
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {strategyDeployment.cta}
            </Button>
            <Button href={strategyDeployment.secondaryHref} variant="secondary">
              {strategyDeployment.secondaryCta}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
