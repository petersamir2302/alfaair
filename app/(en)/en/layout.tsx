import '../../globals.css';
import { SiteShell } from '@/components/SiteShell';
import { siteMetadata } from '@/lib/metadata';

export const metadata = siteMetadata('en');

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
