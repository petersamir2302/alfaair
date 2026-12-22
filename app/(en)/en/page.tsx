import { HomeView, homeMetadata } from '@/components/views/home';

export const revalidate = 300;
export const metadata = homeMetadata('en');

export default function Page() {
  return <HomeView lang="en" />;
}
