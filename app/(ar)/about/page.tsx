import { AboutView, aboutMetadata } from '@/components/views/about';

export const metadata = aboutMetadata('ar');

export default function Page() {
  return <AboutView lang="ar" />;
}
