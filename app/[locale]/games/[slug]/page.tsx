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
    getTranslations({ locale, namespace: ("Games." + slug) as any }),
    getTranslations({ locale, namespace: "Common" }),
  ]);

  const GameComponent = game.component;

  return (
    <ViewTransition enter="fade-in" exit="fade-out" default="none">
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="w-full bg-white/50 backdrop-blur-xl py-4 px-8 flex justify-between items-center z-10 border-b border-slate-100">
        <Link
          href="/"
          className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]"
        >
          ← {tc("back")}
        </Link>
      </div>

      <GameComponent id={game.id} name={t("name")} color={game.color} />
    </div>
    </ViewTransition>
  );
}
