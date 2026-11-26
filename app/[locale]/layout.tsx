import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import "../globals.css";
import ServiceWorker from "@/components/ServiceWorker";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export const viewport: Viewport = {
  themeColor: "#fafaf7",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  return {
    title: t("title"),
    description: t("description"),
    // basePath is not applied to metadata URLs
    manifest: `${process.env.NEXT_PUBLIC_BASE_PATH}/manifest.json`,
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Mind Forge",
    },
  };
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "it" }];
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Static export has no middleware: pass the locale explicitly or next-intl falls back to "en"
  const messages = await getMessages({ locale });

  return (
    <html lang={locale}>
      <body className={`${gabarito.variable} font-sans antialiased`}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
