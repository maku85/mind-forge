"use client";

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const t = useTranslations('Header');

  return (
    <header className="sticky top-0 w-full py-5 px-8 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center justify-between z-30 shadow-sm">
      <Link href="/">
        <h1 className="text-2xl font-black text-slate-900 tracking-tighter">
          Mind<span className="text-blue-600">Forge</span>
        </h1>
      </Link>
      <nav className="flex items-center gap-6 sm:gap-8">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] group">
          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="hidden sm:inline">{t('progress')}</span>
        </Link>
        <Link href="/profile" className="text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] group">
          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="hidden sm:inline">{t('profile')}</span>
        </Link>
        
        <div className="h-4 w-px bg-slate-200 hidden sm:block mx-1" />
        
        <LanguageSwitcher />
      </nav>
    </header>
  );
}
