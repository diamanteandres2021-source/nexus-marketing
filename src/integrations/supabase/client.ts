import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://bcbfqpatgxkjwuzogduh.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_qj6Vhb-EZjadqnCZUyNv1A_uwyTOXpY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
