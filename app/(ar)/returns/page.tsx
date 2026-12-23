import { InfoPage, infoMetadata } from '@/components/InfoPage';
import { RETURNS_PAGE } from '@/lib/returns';

export const metadata = infoMetadata(RETURNS_PAGE);

export default function Page() {
  return <InfoPage data={RETURNS_PAGE} />;
}
