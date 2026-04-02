import { notFound } from "next/navigation";
import { gamesRegistry, getGameById } from "@/games/registry";
import { getTranslations } from "next-intl/server";

export function generateStaticParams() {
  const locales = ['en', 'it'];
  return locales.flatMap((locale) => 
    gamesRegistry.map((game) => ({
      locale,
      slug: game.id,
    }))
  );
}

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug } = await params;
  const game = getGameById(slug);

  if (!game) {
    notFound();
  }

  const t = await getTranslations({ locale: (await params).locale, namespace: "Games." + slug as any });
  const tc = await getTranslations({ locale: (await params).locale, namespace: "Games" });

  const GameComponent = game.component;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-grow flex flex-col">
        <GameComponent name={t('name')} />
      </div>
      
      {/* Informativa Cognitiva */}
      <div className="bg-white border-t border-slate-200 p-8">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">{tc('whyUseful')}</h4>
            <p className="text-slate-700 leading-relaxed font-medium">{t('instruction')}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">{tc('realExample')}</h4>
            <div className="bg-slate-50 p-4 rounded-xl border-l-4 border-emerald-400 italic text-slate-600 italic">
              &quot;{t('instruction')}&quot; 
              {/* Note: In a real app we'd have specific benefit translations in the JSON, 
                  but for now using instruction as placeholder or adding them to JSON */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
