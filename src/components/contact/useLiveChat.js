import { useCallback, useEffect, useRef, useState } from 'react'
import { CHAT_ENABLED } from '../../config/supabase'

// The Supabase client is loaded in its own chunk, so the rest of the page doesn't wait for it.
const loadSupabase = () => import('../../lib/supabase')

// Live chat for one visitor: restores their latest conversation, keeps its messages in sync in
// real time, and sends new ones.
export default function useLiveChat() {
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const libRef = useRef(null)

  const getLib = useCallback(async () => {
    if (!libRef.current) libRef.current = await loadSupabase()
    return libRef.current
  }, [])

  // Pick up where the visitor left off on an earlier visit.
  useEffect(() => {
    if (!CHAT_ENABLED) return undefined
    let cancelled = false
    ;(async () => {
      const lib = await getLib()
      const sb = lib.getSupabase('visitor')
      const { data: { session } } = await sb.auth.getSession()
      if (!session || cancelled) return
      const { data } = await sb
        .from('conversations')
        .select('*')
        .eq('visitor_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (data && !cancelled) setConversation((current) => current || data)
    })().catch(() => {})
    return () => { cancelled = true }
  }, [getLib])

  // Load the conversation's messages and listen for new ones (e.g. replies from the team).
  const conversationId = conversation && conversation.id
  useEffect(() => {
    if (!conversationId || !libRef.current) return undefined
    const lib = libRef.current
    const sb = lib.getSupabase('visitor')
    let active = true

    const fetchAll = () => sb
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at')
      .then(({ data }) => { if (active && data) setMessages((prev) => lib.mergeMessages(prev, data)) })

    const channel = sb
      .channel(`chat-${conversationId}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => setMessages((prev) => lib.mergeMessages(prev, [payload.new])),
      )
      // Live changes start a moment after the channel joins: catch up once they are on.
      .on('system', {}, (event) => { if (event && event.extension === 'postgres_changes' && event.status === 'ok') fetchAll() })
      .subscribe((status) => { if (status === 'SUBSCRIBED') fetchAll() })

    // Catch up on anything missed while the tab was asleep.
    const onVisible = () => { if (document.visibilityState === 'visible') fetchAll() }
    document.addEventListener('visibilitychange', onVisible)

    fetchAll()
    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisible)
      sb.removeChannel(channel)
    }
  }, [conversationId])

  // Start a chat with the visitor's first message. Throws if anything fails, so the caller can
  // fall back to the email form.
  const start = useCallback(async (email, text) => {
    const lib = await getLib()
    const sb = lib.getSupabase('visitor')
    const { data: { session } } = await sb.auth.getSession()
    if (!session) {
      const { error } = await sb.auth.signInAnonymously()
      if (error) throw error
    }
    const { data: conv, error: convError } = await sb
      .from('conversations')
      .insert({ visitor_email: email.trim(), page_url: window.location.href.slice(0, 500) })
      .select()
      .single()
    if (convError) throw convError
    const { data: msg, error: msgError } = await sb
      .from('messages')
      .insert({ conversation_id: conv.id, sender: 'visitor', body: text.trim() })
      .select()
      .single()
    if (msgError) throw msgError
    setMessages([msg])
    setConversation(conv)
    return conv
  }, [getLib])

  const send = useCallback(async (text) => {
    const lib = await getLib()
    const sb = lib.getSupabase('visitor')
    const { data, error } = await sb
      .from('messages')
      .insert({ conversation_id: conversationId, sender: 'visitor', body: text.trim() })
      .select()
      .single()
    if (error) throw new Error(lib.friendlyError(error))
    setMessages((prev) => lib.mergeMessages(prev, [data]))
  }, [conversationId, getLib])

  const reset = useCallback(() => {
    setConversation(null)
    setMessages([])
  }, [])

  return { enabled: CHAT_ENABLED, conversation, messages, start, send, reset }
}
