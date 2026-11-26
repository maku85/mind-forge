"use client";

import { memo, useMemo } from "react";
import { useTranslations } from "next-intl";
import type { DailySession } from "@/lib/storage";
import { useProgressAnalysis, type CategoryTrend } from "@/lib/useProgressAnalysis";

interface DashboardProps {
  history: DailySession[];
}

const ProgressDashboardAdvanced = memo(function ProgressDashboardAdvanced({ history }: DashboardProps) {
  const t = useTranslations('Dashboard');
  const ct = useTranslations('Categories'); // Need to add this
  
  const { 
    recentTrends, 
    categoryPerformance, 
    totalSessions, 
    bestScore, 
    averageWeeklyScore,
    insights 
  } = useProgressAnalysis(history);

  // Chart configuration
  const chartHeight = 120;
  const chartWidth = 400;
  const maxScore = 100;
  
  const chartPoints = useMemo(() => {
    if (recentTrends.length < 2) return "";
    const spacing = chartWidth / (recentTrends.length - 1);
    return recentTrends.map((s, i) =>
      `${i * spacing},${chartHeight - (s.score / maxScore) * chartHeight}`
    ).join(" ");
  }, [recentTrends]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* Top Hero Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
         <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm transition-transform hover:scale-105">
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('totalSessions')}</div>
           <div className="text-3xl font-black text-slate-900">{totalSessions}</div>
         </div>
         <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm transition-transform hover:scale-105">
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('bestScore')}</div>
           <div className="text-3xl font-black text-blue-600">{bestScore}</div>
         </div>
         <div className="hidden sm:block bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm transition-transform hover:scale-105">
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('weeklyAverage')}</div>
           <div className="text-3xl font-black text-emerald-600">{averageWeeklyScore}</div>
         </div>
      </div>

      {/* Main Trend Chart */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white overflow-hidden relative shadow-xl">
        <div className="absolute top-0 right-0 p-10 opacity-5">
           <svg aria-hidden="true" className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>
        </div>
        <div className="flex items-center justify-between mb-8">
           <h3 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">{t('trendTitle')}</h3>
           <div className="flex gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">{t('liveMetrics')}</span>
           </div>
        </div>

        {recentTrends.length > 1 ? (
          <div className="mt-4">
            <svg role="img" aria-label={t('trendTitle')} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-32 overflow-visible">
               <defs>
                 <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
                   <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                 </linearGradient>
               </defs>
               {/* Area under curve */}
               <polygon 
                 points={`${chartPoints} ${chartWidth},${chartHeight} 0,${chartHeight}`}
                 fill="url(#chartGradient)"
               />
               {/* Line */}
               <polyline
                 fill="none"
                 stroke="#3b82f6"
                 strokeWidth="4"
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 points={chartPoints}
               />
            </svg>
            <div className="flex justify-between mt-4 px-1">
               <span className="text-[10px] font-black text-slate-500">{recentTrends[0]?.date}</span>
               <span className="text-[10px] font-black text-slate-500">{recentTrends[recentTrends.length-1]?.date}</span>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-sm italic py-10">{t('insufficientData')}</p>
        )}
      </div>

      {/* Category Breakdown & Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Category Ranking */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8">{t('performanceByDomain')}</h3>
           <div className="space-y-6">
              {categoryPerformance.map((cat: CategoryTrend) => {
                 const improvementStr = cat.improvement > 0 ? `+${cat.improvement}%` : `${cat.improvement}%`;
                 const isPositive = cat.improvement >= 0;

                 return (
                   <div key={cat.category} className="group">
                      <div className="flex items-center justify-between mb-2">
                         <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${cat.color} group-hover:scale-150 transition-transform`}></div>
                            <span className="text-sm font-black text-slate-800">
                               {ct(cat.category.toLowerCase())}
                            </span>
                         </div>
                         <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${isPositive ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                               {improvementStr}
                            </span>
                            <span className="text-sm font-black text-slate-900">{cat.currentAvg}</span>
                         </div>
                      </div>
                      <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                         <div 
                           className={`h-full ${cat.color} rounded-full transition-all duration-1000`} 
                           style={{ width: `${cat.currentAvg}%` }}
                         />
                      </div>
                   </div>
                 );
              })}
           </div>
        </div>

        {/* Coach Insights */}
        <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden flex flex-col justify-center">
           <div className="absolute top-0 right-0 p-10 opacity-10 scale-150">
              <svg aria-hidden="true" className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45l8.15 14.1H3.85L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z"/></svg>
           </div>
           <h3 className="text-xs font-black text-indigo-200 uppercase tracking-[0.3em] mb-8 relative z-10">{t('coachAnalysis')}</h3>
           <div className="space-y-6 relative z-10">
              {insights.map((insight, i) => (
                <div key={insight} className="flex gap-4 p-5 bg-white/10 rounded-2xl border border-white/10 transition-colors hover:bg-white/20 backdrop-blur-sm">
                   <div className="flex-shrink-0 w-6 h-6 bg-blue-400 rounded-lg flex items-center justify-center text-[10px] font-black">
                      {i+1}
                   </div>
                   <p className="text-sm font-bold leading-relaxed">{insight}</p>
                </div>
              ))}
           </div>
        </div>

      </div>

    </div>
  );
});

export default ProgressDashboardAdvanced;
