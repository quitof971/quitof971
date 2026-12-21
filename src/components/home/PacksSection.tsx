"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { PackCard } from "@/components/ui/PackCard";
import { packs, packsSection } from "@/content/packs";

/** "Nos packs phares": two compact packs, side by side on desktop, stacked on mobile. */
export function PacksSection() {
  // Each card opens and closes independently.
  const [openIds, setOpenIds] = useState<string[]>([]);
  const toggle = (id: string) =>
    setOpenIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  // Closed cards share the same height; once one opens, each card sizes to its own content.
  const stretch = openIds.length === 0;
  const alignClass = stretch ? "items-stretch" : "items-start";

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

        <div className={`mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8 ${alignClass}`}>
          {packs.map((pack, index) => (
            <Reveal key={pack.id} delay={index * 0.1} className={stretch ? "h-full" : ""}>
              <div id={pack.id} className={`scroll-mt-28 ${stretch ? "h-full" : ""}`}>
                <PackCard pack={pack} open={openIds.includes(pack.id)} onToggle={() => toggle(pack.id)} />
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-steel">{packsSection.footnote}</p>
      </Container>
    </section>
  );
}
