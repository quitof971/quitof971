"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import type { FaqCategory, FaqItem } from "@/content/faq";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matches(item: FaqItem, terms: string[]): boolean {
  if (terms.length === 0) return true;
  const haystack = normalize(`${item.question} ${item.answer}`);
  return terms.every((term) => haystack.includes(term));
}

function FaqQuestion({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  const baseId = useId();
  const buttonId = `${baseId}-q`;
  const panelId = `${baseId}-a`;

  return (
    <li className="border-b border-border last:border-b-0">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 rounded-md py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          <span className="font-heading text-base font-semibold sm:text-[1.05rem]">{item.question}</span>
          <ChevronDown
            aria-hidden="true"
            className={`h-5 w-5 shrink-0 text-orange transition-transform duration-200 motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={`grid transition-all duration-200 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-3 pb-5 pr-9">
            <p className="text-sm leading-relaxed text-steel sm:text-base">{item.answer}</p>
            {item.links?.length ? (
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
                {item.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-orange hover:underline"
                    >
                      {link.label}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
}

export function FaqExplorer({ categories }: { categories: FaqCategory[] }) {
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<string[]>([]);
  const searchId = useId();

  const terms = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const visible = useMemo(
    () =>
      categories
        .map((category) => ({ ...category, items: category.items.filter((item) => matches(item, terms)) }))
        .filter((category) => category.items.length > 0),
    [categories, terms]
  );
  const total = visible.reduce((sum, category) => sum + category.items.length, 0);
  const searching = terms.length > 0;

  const toggle = (id: string) =>
    setOpenIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
        <div role="search">
          <label htmlFor={searchId} className="sr-only">
            Rechercher dans la FAQ
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-steel"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher…"
              autoComplete="off"
              className="w-full rounded-full border border-border bg-white py-3 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-steel focus:border-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-steel hover:text-black focus-visible:outline-2 focus-visible:outline-orange"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <nav aria-label="Catégories de la FAQ">
          <p className="mb-2.5 hidden text-xs font-semibold uppercase tracking-[0.14em] text-steel lg:block">
            Catégories
          </p>
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
            {categories.map((category) => {
              const shown = visible.some((item) => item.id === category.id);
              return (
                <li key={category.id}>
                  <a
                    href={`#faq-${category.id}`}
                    className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors lg:w-full lg:rounded-lg lg:border-transparent lg:px-3 lg:py-2 lg:hover:bg-black/5 ${
                      shown
                        ? "border-border bg-white text-black/80 hover:border-orange hover:text-orange lg:bg-transparent"
                        : "border-border/50 bg-white/50 text-steel/60 lg:bg-transparent"
                    }`}
                  >
                    {category.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0">
        <p role="status" aria-live="polite" className={searching ? "mb-5 text-sm text-steel" : "sr-only"}>
          {searching ? `${total} résultat${total > 1 ? "s" : ""} pour « ${query.trim()} »` : ""}
        </p>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-border p-6 text-sm text-steel">
            <p className="font-medium text-black">Aucune question ne correspond à votre recherche.</p>
            <p className="mt-1.5">
              Essayez d&apos;autres mots-clés ou{" "}
              <Link href="/contact" className="font-semibold text-orange hover:underline">
                contactez-nous
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {visible.map((category) => (
              <section key={category.id} id={`faq-${category.id}`} aria-labelledby={`faq-title-${category.id}`} className="scroll-mt-32">
                <h2
                  id={`faq-title-${category.id}`}
                  className="border-b-2 border-orange/40 pb-3 font-heading text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  {category.title}
                </h2>
                <ul>
                  {category.items.map((item) => (
                    <FaqQuestion
                      key={item.id}
                      item={item}
                      open={openIds.includes(item.id)}
                      onToggle={() => toggle(item.id)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
