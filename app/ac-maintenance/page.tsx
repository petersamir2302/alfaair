import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { MAINTENANCE_PAGE } from '@/lib/info-pages';

export const metadata = infoMetadata(MAINTENANCE_PAGE);

export default function Page() {
  return <InfoPage data={MAINTENANCE_PAGE} />;
}
