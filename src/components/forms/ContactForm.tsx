"use client";

import { FormEvent, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { site } from "@/content/site";
import { contactFormSchema, serviceOptions, type ContactFormValues } from "@/lib/validation";

function readDefaultServiceFromUrl(): string | undefined {
  const offre = new URLSearchParams(window.location.search).get("offre");
  return offre && (serviceOptions as readonly string[]).includes(offre) ? offre : undefined;
}

function readFormuleFromUrl(): string | undefined {
  const formule = new URLSearchParams(window.location.search).get("formule");
  return formule ? formule.slice(0, 120) : undefined;
}

function subscribeToNothing() {
  return () => {};
}

function getServerDefault(): string | undefined {
  return undefined;
}

type Status = "idle" | "submitting" | "success" | "error";

function buildMailtoLink(data: ContactFormValues) {
  const subject = `Demande de contact — ${data.company} (${data.service})`;
  const body = [
    `Nom et prénom : ${data.fullName}`,
    `Entreprise : ${data.company}`,
    `Secteur d'activité : ${data.sector}`,
    `Téléphone : ${data.phone}`,
    `E-mail : ${data.email}`,
    `Site internet actuel : ${data.currentSite || "Non renseigné"}`,
    `Service recherché : ${data.service}`,
    `Objectifs de l'entreprise : ${data.goals}`,
    `Problématiques rencontrées : ${data.problems}`,
    `Budget envisagé : ${data.budget || "Non renseigné"}`,
    data.message ? `Message complémentaire : ${data.message}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `${site.contact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm() {
  // Static export prerenders this form with no access to the URL, so the
  // defaults taken from the query string can only be resolved once hydrated
  // on the client; useSyncExternalStore keeps that SSR/client mismatch safe.
  // The fields are then remounted via `key` once the defaults are known,
  // since React only applies `defaultValue` to uncontrolled fields at creation.
  const defaultService = useSyncExternalStore(subscribeToNothing, readDefaultServiceFromUrl, getServerDefault);
  const formule = useSyncExternalStore(subscribeToNothing, readFormuleFromUrl, getServerDefault);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setServerMessage(null);
    setErrors({});

    const formData = new FormData(event.currentTarget);
    const raw = {
      fullName: String(formData.get("fullName") || ""),
      company: String(formData.get("company") || ""),
      sector: String(formData.get("sector") || ""),
      phone: String(formData.get("phone") || ""),
      email: String(formData.get("email") || ""),
      currentSite: String(formData.get("currentSite") || ""),
      service: String(formData.get("service") || ""),
      goals: String(formData.get("goals") || ""),
      problems: String(formData.get("problems") || ""),
      budget: String(formData.get("budget") || ""),
      message: String(formData.get("message") || ""),
      consent: formData.get("consent") === "on",
      company_website: String(formData.get("company_website") || ""),
    };

    const parsed = contactFormSchema.safeParse(raw);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      setStatus("error");
      setServerMessage("Merci de corriger les champs signalés ci-dessous.");
      return;
    }

    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
      window.location.href = buildMailtoLink(parsed.data);
      setStatus("success");
      event.currentTarget.reset();
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data satisfies ContactFormValues),
      });
      const result = await response.json();

      if (response.ok && result.ok) {
        setStatus("success");
        event.currentTarget.reset();
        return;
      }

      if (result.fieldErrors) {
        const fieldErrors: Record<string, string> = {};
        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          if (Array.isArray(messages) && messages.length > 0) fieldErrors[key] = messages[0];
        }
        setErrors(fieldErrors);
      }

      setServerMessage(result.message || "Une erreur est survenue. Merci de réessayer.");
      setStatus("error");
    } catch {
      setServerMessage("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 rounded-2xl border border-orange/30 bg-orange/5 p-10 text-center"
      >
        <CheckCircle2 className="h-10 w-10 text-orange" aria-hidden="true" />
        <h2 className="font-heading text-xl font-semibold">
          {process.env.NEXT_PUBLIC_STATIC_EXPORT === "true"
            ? "Votre messagerie s'est ouverte avec votre demande pré-remplie."
            : "Votre demande a bien été envoyée."}
        </h2>
        <p className="max-w-md text-sm text-steel">
          {process.env.NEXT_PUBLIC_STATIC_EXPORT === "true"
            ? `Il ne vous reste plus qu'à cliquer sur envoyer dans votre client mail. Nous revenons vers vous dans les meilleurs délais, ${site.contact.hoursShort}.`
            : `Nous revenons vers vous dans les meilleurs délais, ${site.contact.hoursShort}.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {serverMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-orange/40 bg-orange/5 p-4 text-sm text-black"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
          <span>{serverMessage}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Nom et prénom" name="fullName" autoComplete="name" error={errors.fullName} required />
        <Field label="Nom de l'entreprise" name="company" autoComplete="organization" error={errors.company} required />
        <Field
          label="Secteur d'activité"
          name="sector"
          placeholder="Ex. services, commerce, artisanat"
          error={errors.sector}
          required
        />
        <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" error={errors.phone} required />
        <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" error={errors.email} required />
        <Field
          label="Site internet actuel (facultatif)"
          name="currentSite"
          type="url"
          autoComplete="url"
          placeholder="https://"
          error={errors.currentSite}
        />

        <SelectField
          label="Service recherché"
          name="service"
          options={serviceOptions}
          defaultValue={defaultService}
          error={errors.service}
          required
          className="sm:col-span-2"
        />

        <TextAreaField
          label="Objectifs de l'entreprise"
          name="goals"
          rows={3}
          placeholder="Ex. développer mon activité, lancer une nouvelle offre, structurer mon marketing..."
          error={errors.goals}
          required
          className="sm:col-span-2"
        />
        <TextAreaField
          label="Problématiques rencontrées"
          name="problems"
          rows={3}
          placeholder="Ex. manque de visibilité, site peu performant, difficulté à cibler mes clients..."
          error={errors.problems}
          required
          className="sm:col-span-2"
        />

        <Field
          label="Budget envisagé (facultatif)"
          name="budget"
          placeholder="Ex. 1 000 €"
          error={errors.budget}
          className="sm:col-span-2"
        />

        <TextAreaField
          label="Message complémentaire"
          name="message"
          rows={4}
          defaultValue={formule ? `Offre ou solution concernée : ${formule}` : undefined}
          error={errors.message}
          className="sm:col-span-2"
        />
      </div>

      <p className="flex items-start gap-2.5 rounded-xl border border-border bg-[#F7F8FA] p-4 text-sm leading-relaxed text-black/75">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
        <span>
          Ce formulaire vous permet d&apos;échanger avec nous pour présenter votre projet et être orienté. Il ne
          déclenche pas de diagnostic : le diagnostic marketing ou web est une prestation payante, réalisée selon
          l&apos;offre choisie.
        </span>
      </p>

      <div className="flex items-start gap-3">
        <input
          id="consent"
          name="consent"
          type="checkbox"
          className="mt-1 h-4 w-4 shrink-0 accent-orange"
          aria-describedby={errors.consent ? "consent-error" : undefined}
          aria-invalid={Boolean(errors.consent)}
        />
        <label htmlFor="consent" className="text-sm text-steel">
          J&apos;accepte que mes informations soient utilisées pour être recontacté, conformément à
          la{" "}
          <Link href="/politique-confidentialite" className="font-medium text-black underline">
            politique de confidentialité
          </Link>
          .
        </label>
      </div>
      {errors.consent ? (
        <p id="consent-error" role="alert" className="-mt-4 text-sm text-orange">
          {errors.consent}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-orange px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-orange-light disabled:opacity-60"
      >
        {status === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {status === "submitting" ? "Envoi en cours..." : "Envoyer ma demande"}
      </button>

      <p className="text-xs text-steel">
        Vous pouvez aussi nous écrire directement à{" "}
        <a href={site.contact.emailHref} className="font-medium text-black underline">
          {site.contact.email}
        </a>{" "}
        ou nous appeler au{" "}
        <a href={site.contact.phoneHref} className="font-medium text-black underline">
          {site.contact.phoneDisplay}
        </a>
        .
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  placeholder,
  error,
  required,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-black">
        {label} {required ? <span className="text-orange">*</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`rounded-xl border bg-white px-4 py-3 text-sm outline-none focus-visible:border-orange ${
          error ? "border-orange" : "border-border"
        }`}
      />
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-xs text-orange">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  defaultValue,
  error,
  required,
  className = "",
}: {
  label: string;
  name: string;
  options: readonly string[];
  defaultValue?: string;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-black">
        {label} {required ? <span className="text-orange">*</span> : null}
      </label>
      <select
        key={defaultValue ?? "empty"}
        id={name}
        name={name}
        defaultValue={defaultValue && options.includes(defaultValue) ? defaultValue : ""}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`rounded-xl border bg-white px-4 py-3 text-sm outline-none focus-visible:border-orange ${
          error ? "border-orange" : "border-border"
        }`}
      >
        <option value="" disabled>
          Sélectionner...
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-xs text-orange">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function TextAreaField({
  label,
  name,
  rows = 3,
  placeholder,
  defaultValue,
  error,
  required,
  className = "",
}: {
  label: string;
  name: string;
  rows?: number;
  placeholder?: string;
  defaultValue?: string;
  error?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium text-black">
        {label} {required ? <span className="text-orange">*</span> : null}
      </label>
      <textarea
        key={defaultValue ?? "empty"}
        id={name}
        name={name}
        rows={rows}
        placeholder={placeholder}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`rounded-xl border bg-white px-4 py-3 text-sm outline-none focus-visible:border-orange ${
          error ? "border-orange" : "border-border"
        }`}
      />
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-xs text-orange">
          {error}
        </p>
      ) : null}
    </div>
  );
}
