import type { Metadata } from "next";
import Script from "next/script";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { site } from "@/content/site";
import { breadcrumbJsonLd } from "@/lib/jsonld";

const title = "Contact";
const description =
  "Parlons de vos objectifs de développement : diagnostic marketing, création de site internet ou accompagnement marketing. Téléphone, e-mail ou formulaire.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title, description, url: "/contact" },
};

export default function ContactPage() {
  const breadcrumb = [
    { label: "Accueil", href: "/" },
    { label: "Contact" },
  ];

  return (
    <>
      <Script
        id="contact-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(breadcrumb)) }}
      />

      <PageHero
        eyebrow="Contact"
        title="Parlons de vos objectifs de développement."
        text="Décrivez votre entreprise, vos objectifs et vos problématiques : nous revenons vers vous pour vous orienter vers la solution la plus adaptée."
        breadcrumb={breadcrumb}
      />

      <section className="bg-white py-16 sm:py-24">
        <Container className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4 rounded-2xl border border-border p-6">
              <h2 className="font-heading text-lg font-semibold">Coordonnées directes</h2>
              <a href={site.contact.phoneHref} className="flex items-center gap-2.5 text-sm font-medium hover:text-orange">
                <Phone className="h-4 w-4 text-orange" aria-hidden="true" />
                {site.contact.phoneDisplay}
              </a>
              <a href={site.contact.emailHref} className="flex items-center gap-2.5 text-sm font-medium hover:text-orange">
                <Mail className="h-4 w-4 text-orange" aria-hidden="true" />
                {site.contact.email}
              </a>
              <p className="flex items-start gap-2.5 text-sm text-steel">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
                {site.contact.hours}
              </p>
              <p className="flex items-start gap-2.5 text-sm text-steel">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
                {site.contact.area}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-orange/25 bg-orange/5 p-6 text-sm leading-relaxed text-black/80">
              <h2 className="font-heading text-base font-semibold">Premier échange et diagnostic : deux étapes distinctes</h2>
              <p>
                Le premier échange sert à comprendre votre projet et à vous orienter. Le diagnostic marketing ou
                le diagnostic web est une prestation payante, réalisée selon l&apos;offre choisie.
              </p>
            </div>

            <p className="text-sm text-steel">
              Aucun résultat n&apos;est garanti. Les recommandations dépendent de votre situation, de votre
              marché et de vos moyens.
            </p>
          </div>

          <div className="rounded-2xl border border-border p-6 sm:p-8">
            <ContactForm />
          </div>
        </Container>
      </section>
    </>
  );
}
