import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { INFO_PAGES_EN } from '@/lib/info-pages-en';

const data = INFO_PAGES_EN.find((d) => d.path === '/choose-ac-company')!;

export const metadata = infoMetadata(data, 'en');

export default function Page() {
  return <InfoPage data={data} lang="en" />;
}
