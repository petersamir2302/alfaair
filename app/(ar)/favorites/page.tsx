import { SavedView, savedMetadata } from '@/components/views/saved';

export const revalidate = 300;
export const metadata = savedMetadata('favorites', 'ar');

export default function Page() {
  return <SavedView page="favorites" />;
}
