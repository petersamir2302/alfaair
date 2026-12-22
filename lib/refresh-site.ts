'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

/** Called by the admin screens after a save, so customers see the new price at once. */
export async function refreshPublicSite(): Promise<void> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  revalidatePath('/', 'layout');
}
