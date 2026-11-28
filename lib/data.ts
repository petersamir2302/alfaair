import { createClient } from '@/lib/supabase/server';
import type { Brand, Product } from '@/lib/supabase/types';
import { sortProducts } from '@/lib/catalog';

export async function getProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('products').select('*');
  if (error) {
    console.error('Error fetching products:', error.message);
    return [];
  }
  return sortProducts((data || []) as Product[]);
}

export async function getBrands(): Promise<Brand[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('brands').select('*');
  if (error) {
    console.error('Error fetching brands:', error.message);
    return [];
  }
  return (data || []) as Brand[];
}
