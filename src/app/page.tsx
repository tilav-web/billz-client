import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  // Refresh cookie bo'yicha: sessiya bor → dashboard, aks holda login.
  const store = await cookies();
  redirect(store.has("billz_rt") ? "/dashboard" : "/login");
}
