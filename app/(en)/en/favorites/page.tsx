import { SavedView, savedMetadata } from '@/components/views/saved';

export const revalidate = 300;
export const metadata = savedMetadata('favorites', 'en');

export default function Page() {
  return <SavedView page="favorites" />;
}
