import { z } from "zod";

export const serviceOptions = [
  "Diagnostic marketing Express",
  "Diagnostic marketing Stratégique",
  "Diagnostic marketing Premium",
  "Diagnostic Web Express",
  "Diagnostic Web Complet",
  "Diagnostic Web Premium",
  "Création de site internet",
  "Refonte de site internet",
  "Déploiement de la stratégie marketing",
  "Accompagnement marketing sur mesure",
  "Je ne sais pas encore",
] as const;

export type ServiceOption = (typeof serviceOptions)[number];

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(1, "Le nom et le prénom sont obligatoires.").max(120),
  company: z.string().trim().min(1, "Le nom de l'entreprise est obligatoire.").max(120),
  sector: z.string().trim().min(1, "Le secteur d'activité est obligatoire.").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Le téléphone est obligatoire.")
    .max(20)
    .regex(/^[0-9+().\s-]+$/, "Le numéro de téléphone contient des caractères invalides."),
  email: z.string().trim().min(1, "L'e-mail est obligatoire.").email("L'adresse e-mail est invalide."),
  currentSite: z.string().trim().max(200).optional().or(z.literal("")),
  service: z.enum(serviceOptions, { message: "Merci de sélectionner un service." }),
  goals: z.string().trim().min(1, "Les objectifs de l'entreprise sont obligatoires.").max(1000),
  problems: z.string().trim().min(1, "Les problématiques rencontrées sont obligatoires.").max(1000),
  budget: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  consent: z.literal(true, {
    message: "Merci d'accepter la politique de confidentialité pour continuer.",
  }),
  company_website: z.string().max(0, "Champ invalide.").optional().or(z.literal("")),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
