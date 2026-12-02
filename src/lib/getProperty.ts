import { cache } from 'react';
import { supabase } from './supabase';

// One database read per request, shared by generateMetadata, the layout and
// the page. Deduplicating also keeps metadata and rendered content in sync.
export const getPropertyById = cache(async (id: string) => {
  return supabase
    .from('properties')
    .select('*')
    .eq('id', id)
    .maybeSingle();
});
