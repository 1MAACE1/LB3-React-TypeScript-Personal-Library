import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

console.log("URL:", url)
console.log("KEY:", publishableKey)

if (!url || !publishableKey) {
  throw new Error('Не настроены переменные Supabase в .env.local')
}

export const supabase = createClient(url, publishableKey)