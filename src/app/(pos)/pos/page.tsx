"use client";

import { Loader2 } from "lucide-react";

import { useCurrentShift } from "@/features/pos/api";
import { OpenShiftCard } from "@/features/pos/open-shift-card";
import { PosRegister } from "@/features/pos/pos-register";

export default function PosPage() {
  const { data: shift, isLoading } = useCurrentShift();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!shift || shift.status !== "open") {
    return <OpenShiftCard />;
  }

  return <PosRegister shift={shift} />;
}
