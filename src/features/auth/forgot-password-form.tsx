"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { apiFetch, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Step = "phone" | "otp" | "reset" | "done";

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgot");
  const tc = useTranslations("common");
  const router = useRouter();

  const [step, setStep] = useState<Step>("phone");
  const [pending, setPending] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  function fail(err: unknown) {
    const msg = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "";
    toast.error(tc("error"), { description: msg });
  }

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await apiFetch("/auth/forgot-password", { method: "POST", body: { phone } });
      toast.success(t("otpSent"));
      setStep("otp");
    } catch (err) {
      fail(err);
    } finally {
      setPending(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const res = await apiFetch<{ resetToken: string }>("/auth/forgot-password/verify", {
        method: "POST",
        body: { phone, code },
      });
      setResetToken(res.resetToken);
      setStep("reset");
    } catch (err) {
      fail(err);
    } finally {
      setPending(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await apiFetch("/auth/forgot-password/reset", {
        method: "POST",
        body: { resetToken, newPassword },
      });
      setStep("done");
    } catch (err) {
      fail(err);
    } finally {
      setPending(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">{t("doneMessage")}</p>
        <Button className="w-full" size="lg" onClick={() => router.replace("/login")}>
          {t("backToLogin")}
        </Button>
      </div>
    );
  }

  const submitting = pending;

  return (
    <form
      onSubmit={step === "phone" ? requestOtp : step === "otp" ? verifyOtp : resetPassword}
      className="space-y-5"
    >
      {step === "phone" && (
        <div className="space-y-2">
          <Label htmlFor="phone">{t("phone")}</Label>
          <Input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>
      )}

      {step === "otp" && (
        <div className="space-y-2">
          <Label htmlFor="code">{t("code")}</Label>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>
      )}

      {step === "reset" && (
        <div className="space-y-2">
          <Label htmlFor="newPassword">{t("newPassword")}</Label>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={submitting}>
        {submitting && <Loader2 className="size-4 animate-spin" />}
        {t(`submit.${step}`)}
      </Button>
    </form>
  );
}
