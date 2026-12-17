import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { PackCard } from "@/components/ui/PackCard";
import { packs, packsSection } from "@/content/packs";

/** "Nos packs phares": two premium packs side by side on desktop, stacked on mobile. */
export function PacksSection() {
  return (
    <section id={packsSection.id} className="scroll-mt-24 bg-[#F0F2F5] py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow={packsSection.eyebrow}
          title={packsSection.title}
          text={packsSection.subtitle}
          align="center"
          className="mx-auto text-center"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {packs.map((pack, index) => (
            <Reveal key={pack.id} delay={index * 0.1} className="h-full">
              <div id={pack.id} className="h-full scroll-mt-28">
                <PackCard pack={pack} />
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-steel">{packsSection.footnote}</p>
      </Container>
    </section>
  );
}
