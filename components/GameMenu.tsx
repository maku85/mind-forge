"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";

const GameMenu = memo(function GameMenu({
  id,
  name,
  color,
  onStart,
}: {
  id: string;
  name: string;
  color: string;
  onStart: () => void;
}) {
  const t = useTranslations(`Games.${id}`);
  const tc = useTranslations('Common');

  return (
      <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500 text-center">
        <div className="flex-1 flex flex-col items-center justify-center p-10">
          <div className={`relative w-32 h-32 ${color} rounded-[2rem] flex items-center justify-center mb-10 shadow-sm relative`}>
            <Image
              src={`/icons/games/${id}.svg`}
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              className="relative mix-blend-screen opacity-95"
            />
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
            {name} {id}
          </h1>
          <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
            {t("instruction")}
          </p>
          <button type="button"
            onClick={onStart}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {tc("startGame")}
          </button>
        </div>
      </div>
    );
});

export default GameMenu;
