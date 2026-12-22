'use client';

import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { localizePath } from '@/lib/locale';
import { useLanguage } from './LanguageProvider';

/** next/link that keeps the visitor in the language of the page: "/prices" becomes "/en/prices" on the English site. */
export default function LocalLink({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const { language } = useLanguage();
  return <NextLink href={localizePath(href, language)} {...rest} />;
}

export function useLocalPush() {
  const { language } = useLanguage();
  const router = useRouter();
  return (path: string) => router.push(localizePath(path, language));
}
