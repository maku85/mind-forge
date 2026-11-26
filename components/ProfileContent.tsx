"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import CategoryShape from "@/components/CategoryShape";
import { getGameById } from "@/games";
import { getCognitiveProfile, getDailyHistory, type CognitiveProfile } from "@/lib/storage";
import { computeCognitiveProfile, getRating } from "@/lib/computeCognitiveProfile";

// Literal class names so Tailwind generates them
const BAR_COLOR = {
  memory: "bg-memory",
  attention: "bg-attention",
  inhibition: "bg-inhibition",
  flexibility: "bg-flexibility",
  speed: "bg-ink",
} as const;

export default function ProfileContent() {
  const t = useTranslations('Profile');
  const ct = useTranslations('Categories');
  const dt = useTranslations('Dashboard');
  const gt = useTranslations('Games');
  const [profile, setProfile] = useState<CognitiveProfile | null>(null);

  const locale = useLocale();

  useEffect(() => {
    // Attempt to get saved profile or compute from history
    const saved = getCognitiveProfile();
    if (saved) {
      setProfile(saved);
    } else {
      const history = getDailyHistory();
      if (history.length > 0) {
        setProfile(computeCognitiveProfile(history));
      }
    }
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-3xl mx-auto px-6 py-16">
          <h1 className="text-4xl font-bold">{t('noProfile')}</h1>
          <p className="mt-4 text-lg text-ink-soft max-w-[45ch]">{t('noProfileDesc')}</p>
          <Link
            href="/daily"
            className="mt-8 inline-flex rounded-full bg-ink px-7 py-3.5 font-semibold text-paper hover:bg-ink/85"
          >
            {t('startTraining')}
          </Link>
        </main>
      </div>
    );
  }

  const skills = [
    { category: 'memory', value: profile.memory },
    { category: 'attention', value: profile.attention },
    { category: 'inhibition', value: profile.inhibition },
    { category: 'flexibility', value: profile.flexibility },
    { category: 'speed', value: profile.processingSpeed },
  ] as const;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold">{t('title')}</h1>
        <p className="mt-3 text-ink-soft max-w-[60ch]">{t('disclaimer')}</p>
        <p className="mt-2 text-sm text-ink-soft">
          {t('lastUpdated')}: {new Date(profile.lastUpdated).toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-US')}
        </p>

        <ul className="mt-10 space-y-6">
          {skills.map((skill) => (
            <li key={skill.category}>
              <div className="flex items-baseline justify-between mb-2">
                <span className="flex items-center gap-2 text-lg font-semibold">
                  <CategoryShape category={skill.category} />
                  {ct(skill.category)}
                  <span className="text-sm font-normal text-ink-soft">
                    {/* 0 means no game of this domain has been played yet */}
                    {skill.value > 0 ? t(`rating.${getRating(skill.value)}`) : t('notMeasured')}
                  </span>
                </span>
                <span className="text-3xl font-extrabold">{skill.value > 0 ? skill.value : "–"}</span>
              </div>
              <div className="h-2 bg-ink/5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${BAR_COLOR[skill.category]}`}
                  style={{ width: `${skill.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-14 pt-10 border-t border-line">
          <h2 className="text-2xl font-bold">{dt('optimizeRoutine')}</h2>
          <p className="mt-3 text-ink-soft max-w-[60ch]">{dt('balanceDescription')}</p>
        </section>

        <section className="mt-14 pt-10 border-t border-line">
          <h2 className="text-2xl font-bold mb-6">{t('lastSessionDetails')}</h2>
          <ul>
            {Object.entries(profile.details).map(([id, data]) => (
              <li key={id} className="flex items-center justify-between py-3 border-b border-line">
                <span className="flex items-center gap-2">
                  <CategoryShape category={getGameById(id)?.category ?? ''} className="w-3 h-3" />
                  {gt(`${id}.name`)}
                </span>
                <span className="font-bold">{data.score}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
