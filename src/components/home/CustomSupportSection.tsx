import { ArrowRight, Check, Info } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { customSupport } from "@/content/diagnostics";

export function CustomSupportSection({
  compact = false,
  background = "bg-white",
  id,
}: {
  compact?: boolean;
  background?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`${background} py-16 sm:py-24`}>
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-orange/30 bg-dark px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_90%_0%,rgba(139,47,239,0.22),transparent),radial-gradient(45%_50%_at_0%_100%,rgba(10,77,245,0.18),transparent)]"
            />
            <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="flex flex-col gap-5">
                <Badge tone="white" className="w-fit">
                  {customSupport.badge}
                </Badge>
                <h2
                  className="font-heading font-semibold leading-[1.08] tracking-tight"
                  style={{ fontSize: "clamp(1.75rem, 1.3rem + 1.8vw, 2.8rem)" }}
                >
                  {customSupport.title}
                </h2>
                <p className="text-base leading-relaxed text-white/75">
                  {compact ? customSupport.introShort : customSupport.intro}
                </p>
                {!compact ? (
                  <p className="text-base leading-relaxed text-white/75">{customSupport.pricing}</p>
                ) : null}
                <p className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/80">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-light" aria-hidden="true" />
                  {customSupport.reserved}
                </p>
                <Button
                  href={customSupport.href}
                  className="w-fit"
                  icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  {customSupport.cta}
                </Button>
              </div>

              <ul className="grid grid-cols-1 content-start gap-3 sm:grid-cols-2">
                {customSupport.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/85"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange/20">
                      <Check className="h-3.5 w-3.5 text-orange-light" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
