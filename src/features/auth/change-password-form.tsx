"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { makeChangePasswordSchema, type ChangePasswordValues } from "./schema";
import { apiFetch } from "@/lib/api/client";
import { refreshSession } from "@/lib/auth/refresh";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export function ChangePasswordForm() {
  const t = useTranslations();
  const router = useRouter();

  const schema = useMemo(() => makeChangePasswordSchema(t), [t]);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: { currentPassword: values.currentPassword, newPassword: values.newPassword },
      });
      // Yangi token olish uchun sessiyani yangilaymiz (must_change_password tozalanadi).
      await refreshSession();
      toast.success(t("auth.changePassword.success"));
      router.replace("/dashboard");
    } catch (err) {
      toast.error(t("common.error"), {
        description: err instanceof Error ? err.message : t("common.error"),
      });
    }
  };

  const fields: (keyof ChangePasswordValues)[] = [
    "currentPassword",
    "newPassword",
    "confirmPassword",
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {fields.map((name) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t(`auth.changePassword.${name}`)}</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}

        <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {t("auth.changePassword.submit")}
        </Button>
      </form>
    </Form>
  );
}
