import { ProductsView, productsMetadata } from '@/components/views/products';

export const revalidate = 300;
export const metadata = productsMetadata('ar');

export default function Page() {
  return <ProductsView lang="ar" />;
}
