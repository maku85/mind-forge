"use client";

import { memo } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { BarChart2, User } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

const Header = memo(function Header() {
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
          <BarChart2 className="w-5 h-5 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
          <span className="hidden sm:inline">{t('progress')}</span>
        </Link>
        <Link href="/profile" className="text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] group">
          <User className="w-5 h-5 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
          <span className="hidden sm:inline">{t('profile')}</span>
        </Link>
        
        <div className="h-4 w-px bg-slate-200 hidden sm:block mx-1" />
        
        <LanguageSwitcher />
      </nav>
    </header>
  );
});

export default Header;
