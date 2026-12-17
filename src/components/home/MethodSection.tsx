import { ArrowRight, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProcessSteps } from "@/components/ui/ProcessSteps";
import { methodSteps } from "@/content/services";
import { diagnosticNotice } from "@/content/diagnostics";

export function MethodSection() {
  return (
    <section id="methode" className="bg-dark py-20 text-white sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Notre méthode"
          title="Du diagnostic à l'optimisation, une démarche en six étapes."
          tone="light"
        />

        <ProcessSteps steps={methodSteps} />

        <p className="mt-10 flex max-w-3xl items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/75">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
          {diagnosticNotice}
        </p>

        <div className="mt-8 flex justify-center lg:justify-start">
          <Button
            href="/diagnostic-marketing"
            variant="ghost"
            size="md"
            className="text-white/80 hover:text-white"
            icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Découvrir nos services
          </Button>
        </div>
      </Container>
    </section>
  );
}
