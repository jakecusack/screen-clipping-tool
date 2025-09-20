import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jdxjfxpfjmwmwgqxryqw.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkeGpmeHBmam13bXdncXhyeXF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzNTQwMzEsImV4cCI6MjA3MzkzMDAzMX0.oVQ719iH1qj5WuwQIfqzsw0xfBd5iuzG0ZWcTKiKDNc'

export const supabase = createClient(supabaseUrl, supabaseKey)
