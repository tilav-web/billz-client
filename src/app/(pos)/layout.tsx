import type { ReactNode } from "react";

import { PosShell } from "@/components/pos/pos-shell";

export default function PosLayout({ children }: { children: ReactNode }) {
  return <PosShell>{children}</PosShell>;
}
