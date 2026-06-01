"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { makeRegisterSchema, type RegisterValues } from "./schema";
import { useRegister } from "./api";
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

export function RegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const register = useRegister();

  const schema = useMemo(() => makeRegisterSchema(t), [t]);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { companyName: "", fullName: "", phone: "", email: "", password: "" },
  });

  const onSubmit = (values: RegisterValues) => {
    register.mutate(
      { ...values, email: values.email || undefined },
      {
        onSuccess: () => {
          toast.success(t("auth.register.success"));
          router.replace("/dashboard");
        },
        onError: (err) => {
          toast.error(t("common.error"), {
            description: err instanceof Error ? err.message : t("common.error"),
          });
        },
      },
    );
  };

  const fields: { name: keyof RegisterValues; type?: string; autoComplete?: string }[] = [
    { name: "companyName", autoComplete: "organization" },
    { name: "fullName", autoComplete: "name" },
    { name: "phone", type: "tel", autoComplete: "tel" },
    { name: "email", type: "email", autoComplete: "email" },
    { name: "password", type: "password", autoComplete: "new-password" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {fields.map((f) => (
          <FormField
            key={f.name}
            control={form.control}
            name={f.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t(`auth.register.${f.name}`)}</FormLabel>
                <FormControl>
                  <Input
                    type={f.type ?? "text"}
                    autoComplete={f.autoComplete}
                    placeholder={t(`auth.register.${f.name}Placeholder`)}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}

        <Button type="submit" className="w-full" size="lg" disabled={register.isPending}>
          {register.isPending && <Loader2 className="size-4 animate-spin" />}
          {register.isPending ? t("auth.register.submitting") : t("auth.register.submit")}
        </Button>
      </form>
    </Form>
  );
}
