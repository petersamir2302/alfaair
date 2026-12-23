import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { RETURNS_PAGE_EN } from '@/lib/returns';

export const metadata = infoMetadata(RETURNS_PAGE_EN, 'en');

export default function Page() {
  return <InfoPage data={RETURNS_PAGE_EN} lang="en" />;
}
