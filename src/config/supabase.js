// Live chat settings (Supabase).
//
// Paste your Supabase project URL and its anon / publishable key below, or set
// REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY at build time. Both are public by
// design and safe to commit: Row Level Security in supabase/schema.sql decides what each
// visitor can read. Never put the service_role / secret key here.
//
// While these are empty, the contact section works as the plain email form and /admin
// explains that chat is not set up.

export const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL ||
  'https://wlijuuboidegcekkwdnh.supabase.co'
export const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndsaWp1dWJvaWRlZ2Nla2t3ZG5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMzk2NjgsImV4cCI6MjExMjcxNTY2OH0.U8umqgdsC8QjQqqFJwApbJhdRZj2FnHAnUuV61XS9_4'

export const CHAT_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
