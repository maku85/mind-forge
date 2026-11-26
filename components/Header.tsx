"use client";

import { memo } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { BarChart2, User } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import CategoryShape from './CategoryShape';

const Header = memo(function Header() {
  const t = useTranslations('Header');

  return (
    <header className="border-b border-line">
      <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold">
          <span className="flex items-center gap-1">
            <CategoryShape category="memory" className="w-3 h-3" />
            <CategoryShape category="attention" className="w-3 h-3" />
            <CategoryShape category="inhibition" className="w-3 h-3" />
          </span>
          Mind Forge
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-ink-soft hover:text-ink">
            <BarChart2 aria-hidden="true" className="w-4 h-4" />
            <span className="sr-only sm:not-sr-only">{t('progress')}</span>
          </Link>
          <Link href="/profile" className="flex items-center gap-1.5 text-ink-soft hover:text-ink">
            <User aria-hidden="true" className="w-4 h-4" />
            <span className="sr-only sm:not-sr-only">{t('profile')}</span>
          </Link>
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
});

export default Header;
