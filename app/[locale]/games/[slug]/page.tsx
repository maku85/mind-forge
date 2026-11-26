import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { Link } from "@/i18n/navigation";

import { gamesRegistry, getGameById } from "@/games/registry";

export function generateStaticParams() {
  const locales = ["en", "it"];
  return locales.flatMap((locale) =>
    gamesRegistry.map((game) => ({
      locale,
      slug: game.id,
    })),
  );
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const game = getGameById(slug);
  if (!game) notFound();

  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: `Games.${slug}` }),
    getTranslations({ locale, namespace: "Common" }),
  ]);

  const GameComponent = game.component;

  return (
    <ViewTransition enter="fade-in" exit="fade-out" default="none">
      <div className="min-h-screen flex flex-col">
        <div className="border-b border-line">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center">
            <Link href="/" className="text-sm font-medium text-ink-soft hover:text-ink">
              ← {tc("back")}
            </Link>
          </div>
        </div>
        <GameComponent name={t("name")} />
      </div>
    </ViewTransition>
  );
}
