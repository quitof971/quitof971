import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { complementarySolutions } from "@/content/home";

export function ComplementarySolutionsSection() {
  return (
    <section className="bg-[#F0F2F5] py-16 sm:py-20">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-6">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="text-sm font-semibold uppercase tracking-[0.14em] text-orange">
                Solutions complémentaires
              </span>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Des solutions complémentaires, selon vos besoins.
              </h2>
              <p className="text-base leading-relaxed text-steel">
                Elles peuvent être proposées indépendamment ou à la suite d&apos;un diagnostic.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2.5">
              {complementarySolutions.map((solution) => (
                <li
                  key={solution}
                  className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-black/75"
                >
                  {solution}
                </li>
              ))}
            </ul>

            <Button
              href="/offres"
              variant="secondary"
              className="w-fit"
              icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Voir toutes nos offres
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
