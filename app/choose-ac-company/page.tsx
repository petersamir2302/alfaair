import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { CHOOSE_PAGE } from '@/lib/info-pages';

export const metadata = infoMetadata(CHOOSE_PAGE);

export default function Page() {
  return <InfoPage data={CHOOSE_PAGE} />;
}
