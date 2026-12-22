import { ProductView, productMetadata, productParams } from '@/components/views/product';

export const revalidate = 300;
// Every product page is built ahead and served from the CDN; new products are added on first visit.
export const generateStaticParams = productParams;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  return productMetadata((await params).id, 'en');
}

export default async function Page({ params }: Props) {
  return <ProductView param={(await params).id} lang="en" />;
}
