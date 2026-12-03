import { Lightbulb, Search, Target } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { approach } from "@/content/home";

const icons = [Search, Lightbulb, Target];

export function ApproachSection() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow={approach.eyebrow}
          title={approach.title}
          text={approach.text}
          className="max-w-3xl"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {approach.steps.map((step, index) => {
            const Icon = icons[index];
            return (
              <Reveal key={step.title} delay={index * 0.1}>
                <div className="flex h-full flex-col gap-4 rounded-2xl border border-border p-6 sm:p-7">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-orange/10">
                    <Icon className="h-5 w-5 text-orange" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-steel">{step.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
