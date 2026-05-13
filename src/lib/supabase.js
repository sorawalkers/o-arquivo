import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://nelvzbnuwaoniezzrhcd.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_FlJvL05r3bd_tZl1COS4gA_LljEt5pS'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
