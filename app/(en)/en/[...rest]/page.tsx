import { notFound } from 'next/navigation';

/** Any address with no page shows the not-found page of this language. */
export default function Page() {
  notFound();
}
