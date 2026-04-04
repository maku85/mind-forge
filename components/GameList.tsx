"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { gamesRegistry } from "@/games";

export default function GameList() {
  const t = useTranslations('Games');
  
  return (
    <section className="mb-14">
      <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight px-2">{t('exploreTitle')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {gamesRegistry.map((game) => (
          <Link href={`/games/${game.id}`} key={game.id} className="block group h-full">
            <div className="border border-slate-100 rounded-[2rem] p-8 bg-white shadow-sm hover:shadow-xl transition-[transform,box-shadow] duration-300 h-full flex flex-col group-hover:-translate-y-1">
              <div className="flex items-center mb-4">
                <div className={`w-3 h-3 rounded-full mr-3 ${game.color} shadow-sm shadow-current`}></div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{game.category}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-3 group-hover:text-blue-600 transition-colors tracking-tight">
                {t(`${game.id}.name` as any)}
              </h3>
              <p className="text-slate-500 font-medium mb-6 leading-relaxed">
                {t(`${game.id}.description` as any)}
              </p>
              <div className="mt-auto pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-tight mb-1">{t('trainsLabel')}</p>
                <p className="text-sm text-slate-500 italic leading-snug">
                  {t(`${game.id}.trains` as any)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
