import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { SiteHeader } from "../../components/site-header";
import { PrintRoller } from "../../components/print-roller";
import { routing } from "../../i18n/routing";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "Yuri Cunha",
    template: "%s | Yuri Cunha",
  },
  description: "Yuri Cunha. Engineering, data and product.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = (await import(`../../messages/${locale}.json`)).default;

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SiteHeader />
          <PrintRoller />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
