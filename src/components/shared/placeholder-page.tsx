import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ComingSoon } from "@/components/shared/coming-soon";

/** Hali qurilmagan modul sahifasi (nav title + ComingSoon). */
export async function PlaceholderPage({ navKey }: { navKey: string }) {
  const t = await getTranslations();
  return (
    <div>
      <PageHeader title={t(`nav.${navKey}`)} />
      <ComingSoon title={t("comingSoon.title")} description={t("comingSoon.description")} />
    </div>
  );
}
