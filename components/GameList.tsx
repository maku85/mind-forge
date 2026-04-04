"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { gamesRegistry } from "@/games";

export default function GameList() {
  const t = useTranslations('Games');
  const catT = useTranslations('Categories');

  return (
    <section className="mb-14">
      <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight px-2">{t('exploreTitle')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {gamesRegistry.map((game) => (
          <Link href={`/games/${game.id}`} key={game.id} className="block group h-full">
            <div className="rounded-[2rem] overflow-hidden bg-white shadow-sm hover:shadow-xl transition-[transform,box-shadow] duration-300 h-full flex flex-col group-hover:-translate-y-1 border border-slate-100">

              <div className={`relative h-32 ${game.color} flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-0 bg-black/10" />
                <Image
                  src={`/icons/games/${game.id}.svg`}
                  alt=""
                  aria-hidden="true"
                  width={96}
                  height={96}
                  className="relative mix-blend-screen opacity-95"
                />
              </div>

              {/* Card content */}
              <div className="p-7 flex flex-col flex-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                  {catT(game.category as any)}
                </span>
                <h3 className="text-xl font-black text-slate-900 mb-3 group-hover:text-blue-600 transition-colors tracking-tight leading-tight">
                  {t(`${game.id}.name` as any)}
                </h3>
                <p className="text-slate-500 font-medium mb-6 leading-relaxed text-sm">
                  {t(`${game.id}.description` as any)}
                </p>
                <div className="mt-auto pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-tight mb-1">{t('trainsLabel')}</p>
                  <p className="text-sm text-slate-500 italic leading-snug">
                    {t(`${game.id}.trains` as any)}
                  </p>
                </div>
              </div>

            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
