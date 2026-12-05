import { getTranslations } from "next-intl/server";
import Link from "next/link";

export default async function RootNotFound() {
  const t = await getTranslations("notFound");

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 text-center md:pb-32 md:pt-28">
      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("badge")}
      </h1>
      <p className="mt-6 text-lg text-ink-soft">{t("subtitle")}</p>
      <Link
        href="/"
        aria-label="Home"
        className="mt-10 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>
    </main>
  );
}
