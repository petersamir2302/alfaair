import { CalculatorView, calculatorMetadata } from '@/components/views/calculator';

export const revalidate = 300;
export const metadata = calculatorMetadata('ar');

export default function Page() {
  return <CalculatorView lang="ar" />;
}
