"use client";

import Header from "@/components/Header";
import { useTranslations, useLocale } from "next-intl";
import { useDailyProgress } from "@/lib/useDailyProgress";
import ProgressDashboardAdvanced from "@/components/ProgressDashboardAdvanced";
import { Link } from "@/i18n/navigation";

export default function DashboardContent() {
  const { history } = useDailyProgress();
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex items-center gap-6 mb-12">
          <Link href="/" className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-900 hover:text-white transition-[transform,colors] active:scale-90">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">{t('analysisTitle')}</h1>
        </div>

        <ProgressDashboardAdvanced history={history} />

        {history.length > 0 && (
          <div className="mt-16 bg-white rounded-[3rem] p-10 shadow-xl border border-slate-50">
            <h3 className="text-xl font-black text-slate-900 mb-8 tracking-tight">{t('activityHistory')}</h3>
            <div className="space-y-4">
               {history.slice().reverse().map((session, i) => (
                 <div key={i} className="flex items-center justify-between p-6 rounded-[2rem] hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                    <div className="flex flex-col">
                       <span className="font-black text-slate-800 text-lg">
                          {new Date(session.date).toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                       </span>
                       <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">
                          {Object.keys(session.gameScores).length} {t('exercisesCompleted')}
                       </span>
                    </div>
                    <div className="text-3xl font-black text-blue-600 group-hover:scale-110 transition-transform tracking-tighter">
                       {session.totalScore}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
