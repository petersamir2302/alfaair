import { CategoryView, categoryMetadata, categoryParams } from '@/components/views/category';

export const revalidate = 300;
export const generateStaticParams = categoryParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return categoryMetadata((await params).slug, 'en');
}

export default async function Page({ params }: Props) {
  return <CategoryView slug={(await params).slug} lang="en" />;
}
