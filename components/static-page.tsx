import { getTranslations } from "next-intl/server";

import { MdxBody } from "./mdx-body";
import { PrintShell } from "./print-shell";
import { readPageMdx } from "../lib/page-content";

export async function StaticPage({
  locale,
  namespace,
  slug,
  folio,
}: {
  locale: string;
  namespace: string;
  slug: string;
  folio: string;
}) {
  const t = await getTranslations(namespace);
  const source = await readPageMdx(locale, slug);

  return (
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio={folio}
    >
      <MdxBody source={source} />
    </PrintShell>
  );
}
