import { ArrowRight, Check, Compass, Globe } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { mainExpertises } from "@/content/home";

const icons = [Compass, Globe];

export function ExpertisesSection() {
  return (
    <section className="relative overflow-hidden bg-black py-20 text-white sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_85%_10%,rgba(139,47,239,0.2),transparent),radial-gradient(45%_40%_at_10%_90%,rgba(10,77,245,0.16),transparent)]"
      />
      <Container className="relative">
        <SectionHeading
          eyebrow="Nos expertises"
          title="Nos deux expertises principales."
          tone="light"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {mainExpertises.map((expertise, index) => {
            const Icon = icons[index];
            return (
              <Reveal key={expertise.id} delay={index * 0.1}>
                <TiltCard className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-white/[0.04] p-7 sm:p-9">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-orange/15">
                    <Icon className="h-6 w-6 text-orange-light" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-3">
                    <h3 className="font-heading text-2xl font-semibold">{expertise.name}</h3>
                    <p className="text-base leading-relaxed text-white/70">{expertise.text}</p>
                  </div>
                  <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 sm:grid-cols-2">
                    {expertise.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button
                    href={expertise.href}
                    className="mt-auto w-full sm:w-fit"
                    icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  >
                    {expertise.cta}
                  </Button>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
