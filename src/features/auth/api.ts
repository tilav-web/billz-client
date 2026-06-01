"use client";

import { useMutation } from "@tanstack/react-query";

import { loginViaBff, registerViaBff, type LoginResult } from "@/lib/auth/session";
import type { AuthUser } from "@/stores/auth-store";

export interface LoginInput {
  phone: string;
  password: string;
}

export interface RegisterInput {
  companyName: string;
  fullName: string;
  phone: string;
  password: string;
  email?: string;
}

/** Login — BFF (`/api/auth/login`) orqali (refresh httpOnly cookie o'rnatiladi). */
export function useLogin() {
  return useMutation<LoginResult, Error, LoginInput>({
    mutationFn: (input) => loginViaBff(input),
  });
}

/** Register-company — BFF (`/api/auth/register`) orqali. */
export function useRegister() {
  return useMutation<AuthUser, Error, RegisterInput>({
    mutationFn: (input) => registerViaBff(input),
  });
}
