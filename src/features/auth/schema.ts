import { z } from "zod";

type Translator = (key: string, values?: Record<string, string | number>) => string;

/** Login validatsiya sxemasi. Backend yagona haqiqat — bu faqat UX uchun. */
export function makeLoginSchema(t: Translator) {
  return z.object({
    phone: z
      .string()
      .min(1, t("validation.phoneRequired"))
      .regex(/^\+998\d{9}$/, t("validation.phoneInvalid")),
    password: z
      .string()
      .min(1, t("validation.passwordRequired"))
      .min(6, t("validation.passwordMin", { min: 6 })),
  });
}

export type LoginValues = z.infer<ReturnType<typeof makeLoginSchema>>;

/** Kompaniya ro'yxatdan o'tkazish sxemasi. */
export function makeRegisterSchema(t: Translator) {
  return z.object({
    companyName: z.string().min(1, t("validation.companyRequired")).max(160),
    fullName: z.string().min(1, t("validation.nameRequired")).max(160),
    phone: z
      .string()
      .min(1, t("validation.phoneRequired"))
      .regex(/^\+998\d{9}$/, t("validation.phoneInvalid")),
    email: z.union([z.literal(""), z.string().email(t("validation.emailInvalid"))]).optional(),
    password: z
      .string()
      .min(1, t("validation.passwordRequired"))
      .min(8, t("validation.passwordMin", { min: 8 })),
  });
}

export type RegisterValues = z.infer<ReturnType<typeof makeRegisterSchema>>;

/** Parol o'zgartirish (must_change_password) sxemasi. */
export function makeChangePasswordSchema(t: Translator) {
  return z
    .object({
      currentPassword: z.string().min(1, t("validation.passwordRequired")),
      newPassword: z
        .string()
        .min(1, t("validation.passwordRequired"))
        .min(8, t("validation.passwordMin", { min: 8 })),
      confirmPassword: z.string().min(1, t("validation.passwordRequired")),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
      path: ["confirmPassword"],
      message: t("validation.passwordMismatch"),
    });
}

export type ChangePasswordValues = z.infer<ReturnType<typeof makeChangePasswordSchema>>;
