import { z } from "zod";

export type AuthLocale = "fr" | "en";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  rememberMe: z.boolean().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export function createSignupSchema(locale: AuthLocale) {
  const fr = locale === "fr";
  return z.object({
    lastName: z
      .string()
      .min(1, fr ? "Le nom est requis." : "Required.")
      .max(80, fr ? "80 caractères maximum." : "Maximum 80 characters."),
    firstName: z
      .string()
      .min(1, fr ? "Le prénom est requis." : "Required.")
      .max(80, fr ? "80 caractères maximum." : "Maximum 80 characters."),
    email: z.email(
      fr ? "Adresse e-mail invalide." : "Please enter a valid email address.",
    ),
    password: z
      .string()
      .min(
        8,
        fr
          ? "Le mot de passe doit contenir au moins 8 caractères."
          : "Password must be at least 8 characters.",
      ),
  });
}

/** @deprecated Use createSignupSchema(locale) for localized messages */
export const signupSchema = createSignupSchema("en");

export type SignupInput = z.infer<ReturnType<typeof createSignupSchema>>;

