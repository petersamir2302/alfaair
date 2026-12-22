import { ProductsView, productsMetadata } from '@/components/views/products';

export const revalidate = 300;
export const metadata = productsMetadata('en');

export default function Page() {
  return <ProductsView lang="en" />;
}
