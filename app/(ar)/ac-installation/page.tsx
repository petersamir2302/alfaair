import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { INSTALL_PAGE } from '@/lib/info-pages';

export const metadata = infoMetadata(INSTALL_PAGE);

export default function Page() {
  return <InfoPage data={INSTALL_PAGE} />;
}
