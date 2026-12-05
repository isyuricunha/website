import { setRequestLocale } from "next-intl/server";

import Specimen from "../../components/specimen";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Specimen />;
}
