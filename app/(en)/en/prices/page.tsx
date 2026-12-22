import { PricesView, pricesMetadata } from '@/components/views/prices';

export const revalidate = 300;
export const generateMetadata = () => pricesMetadata('en');

export default function Page() {
  return <PricesView lang="en" />;
}
