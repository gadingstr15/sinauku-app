// src/lib/supabaseClient.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY;

// Kita buat satu koneksi di sini, lalu kita ekspor
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
