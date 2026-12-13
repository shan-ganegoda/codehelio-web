import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config/supabase'

// One client per role. Visitors and team members keep their sign-ins under separate keys, so
// opening /admin in the same browser doesn't turn the site chat into the admin's account.
const clients = {}

export function getSupabase(kind = 'visitor') {
  if (!clients[kind]) {
    clients[kind] = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storageKey: `codehelio-chat-${kind}`,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  }
  return clients[kind]
}

// Add new rows to a message list, skipping ones already there, oldest first.
export function mergeMessages(list, incoming) {
  const byId = new Map(list.map((m) => [m.id, m]))
  incoming.forEach((m) => byId.set(m.id, m))
  return Array.from(byId.values()).sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
}

export function friendlyError(error) {
  const text = (error && error.message) || ''
  if (/too quickly|too many/i.test(text)) return text
  if (/anonymous sign-ins are disabled/i.test(text)) return 'Chat is not available right now.'
  return 'That did not send. Please check your connection and try again.'
}
