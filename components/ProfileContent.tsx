"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { Brain, Eye, ShieldOff, Shuffle, Zap } from "lucide-react";
import { getCognitiveProfile, getDailyHistory, CognitiveProfile } from "@/lib/storage";
import { computeCognitiveProfile, getRating } from "@/lib/computeCognitiveProfile";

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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-slate-200 rounded-full mb-6 animate-pulse" />
        <h1 className="text-2xl font-black text-slate-800 mb-2">{t('noProfile')}</h1>
        <p className="text-slate-500 mb-8 max-w-xs">{t('noProfileDesc')}</p>
        <Link href="/daily">
          <button className="bg-blue-600 text-white px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs shadow-lg">
            {t('startTraining')}
          </button>
        </Link>
      </div>
    );
  }

  const skills = [
    { label: ct('memory'), value: profile.memory, color: "bg-purple-500", icon: Brain },
    { label: ct('attention'), value: profile.attention, color: "bg-cyan-500", icon: Eye },
    { label: ct('inhibition'), value: profile.inhibition, color: "bg-red-500", icon: ShieldOff },
    { label: ct('flexibility'), value: profile.flexibility, color: "bg-amber-500", icon: Shuffle },
    { label: ct('speed'), value: profile.processingSpeed, color: "bg-blue-500", icon: Zap },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-10 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500" />
        <Link href="/" className="absolute left-6 top-10 text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
          ← {t('back')}
        </Link>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">{t('analytics')}</p>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">{t('title')}</h1>
        <p className="text-slate-400 text-xs font-bold mt-2 lowercase">{t('lastUpdated')}: {new Date(profile.lastUpdated).toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-US')}</p>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-8 mt-4">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {skills.map((skill) => (
            <div key={skill.label} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl transition-shadow duration-500 group">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${skill.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                    <skill.icon className="w-6 h-6 text-white" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-lg">{skill.label}</h3>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${skill.value >= 70 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                      {t(`rating.${getRating(skill.value)}` as any)}
                    </span>
                  </div>
                </div>
                <div className="text-4xl font-black text-slate-900 lining-nums">{skill.value}</div>
              </div>

              {/* Progress Bar */}
              <div className="h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                <div 
                  className={`h-full ${skill.color} transition-all duration-1000 ease-out`}
                  style={{ width: `${skill.value}%` }}
                />
              </div>
            </div>
          ))}

          {/* Overall Balance Card */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white md:col-span-2 overflow-hidden relative">
             <div className="relative z-10">
                <h3 className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mb-2">{dt('mentalBalance')}</h3>
                <div className="text-3xl font-black mb-4">{dt('optimizeRoutine')}</div>
                <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                   {dt('balanceDescription')}
                </p>
             </div>
             <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl" />
          </div>
        </div>

        {/* Details Section */}
        <div className="space-y-6 pt-6">
           <h3 className="font-black text-slate-800 text-xl tracking-tight flex items-center px-4">
              <span className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
              {t('lastSessionDetails')}
           </h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(profile.details).map(([id, data]: [string, any]) => (
                <div key={id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {gt(`${id}.name` as any)}
                      </span>
                      <span className="text-lg font-black text-slate-900">{data.score}</span>
                   </div>
                   <div className="space-y-2">
                      {Object.entries(data.metrics).map(([mKey, mVal]: [string, any]) => (
                        <div key={mKey} className="flex justify-between text-[10px] font-bold">
                           <span className="text-slate-400 uppercase truncate mr-2">{mKey}</span>
                           <span className="text-slate-700">{typeof mVal === 'number' ? Math.round(mVal) : mVal}</span>
                        </div>
                      ))}
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
