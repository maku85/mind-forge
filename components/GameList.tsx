"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { gamesRegistry } from "@/games";
import CategoryShape from "./CategoryShape";

const CATEGORY_ORDER = ["memory", "attention", "inhibition", "flexibility", "speed"] as const;

export default function GameList() {
  const t = useTranslations('Games');
  const catT = useTranslations('Categories');

  return (
    <section className="py-12 border-t border-line">
      <h2 className="text-2xl font-bold mb-8">{t('exploreTitle')}</h2>
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {CATEGORY_ORDER.map((category) => (
          <div key={category}>
            <h3 className="flex items-center gap-2 font-semibold mb-2">
              <CategoryShape category={category} />
              {catT(category)}
            </h3>
            <ul>
              {gamesRegistry
                .filter((game) => game.category === category)
                .map((game) => (
                  <li key={game.id}>
                    <Link href={`/games/${game.id}`} className="block -mx-3 px-3 py-3 rounded-lg hover:bg-ink/5">
                      <span className="block font-semibold">{t(`${game.id}.name`)}</span>
                      <span className="block text-sm text-ink-soft mt-0.5">{t(`${game.id}.description`)}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
