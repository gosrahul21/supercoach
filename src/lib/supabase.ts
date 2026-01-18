import { createClient } from '@supabase/supabase-js'

// NEXT_PUBLIC_SUPABASE_URL=
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL 
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)