import { createNavigation } from 'next-intl/navigation';

export const locales = ['en', 'it'] as const;
export const localePrefix = 'always';

export const { Link, redirect, usePathname, useRouter } = createNavigation({
  locales,
  defaultLocale: 'en',
  localePrefix
});
