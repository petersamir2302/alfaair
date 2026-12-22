import { CalculatorView, calculatorMetadata } from '@/components/views/calculator';

export const revalidate = 300;
export const metadata = calculatorMetadata('en');

export default function Page() {
  return <CalculatorView lang="en" />;
}
