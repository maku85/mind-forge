import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import "../globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export const metadata: Metadata = {
  title: "Mind Forge - Cognitive Mini-Games",
  description: "A PWA with cognitive mini-games for memory and attention.",
  // basePath is not applied to metadata URLs, so prefix it like next.config does
  manifest: `${process.env.NODE_ENV === "production" ? "/mind-forge" : ""}/manifest.json`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mind Forge",
  },
};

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
      </body>
    </html>
  );
}
