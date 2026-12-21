import { ArrowRight, Lightbulb, Search, Target } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { approach, philosophy } from "@/content/home";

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

        <Reveal>
          <div className="mt-10 flex flex-col gap-5 rounded-2xl border border-orange/25 bg-[#F7F8FA] p-6 sm:p-8">
            <p className="max-w-3xl text-base leading-relaxed text-black/80">{philosophy.text}</p>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-2.5" aria-label="Notre démarche">
              {philosophy.chain.map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="rounded-full border border-border bg-white px-3.5 py-1.5 text-sm font-medium text-black/80">
                    {step}
                  </span>
                  {index < philosophy.chain.length - 1 ? (
                    <ArrowRight className="h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
