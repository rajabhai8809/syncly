import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error("Missing SUPABASE_URL in .env.local");
}

if (!supabaseKey) {
  throw new Error("Missing SUPABASE_ANON_KEY in .env.local");
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;