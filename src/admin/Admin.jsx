import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getSupabase, mergeMessages } from '../lib/supabase'
import { CHAT_ENABLED } from '../config/supabase'
import Logo from '../assets/1Artboard/CodeHelio_Logo_light.webp'
import LogoDark from '../assets/1Artboard/CodeHelio_Logo.webp'
import './Admin.css'

const sb = CHAT_ENABLED ? getSupabase('admin') : null

const formatTime = (value) => {
  const d = new Date(value)
  const sameDay = d.toDateString() === new Date().toDateString()
  return sameDay
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

const isWaiting = (c) => c.status === 'open' && c.last_sender === 'visitor'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    if (err) setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message)
    setBusy(false)
  }

  return (
    <div className="adm__center">
      <form className="adm__card" onSubmit={submit}>
        <img src={LogoDark} alt="CodeHelio" className="adm__logo" />
        <h1>Chat inbox</h1>
        <label>
          Email
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm__error" role="alert">{error}</p>}
        <button type="submit" className="adm__btn" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  )
}

function Inbox({ session }) {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('open')
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notify, setNotify] = useState(typeof Notification !== 'undefined' && Notification.permission === 'granted')
  const selectedRef = useRef(null)
  const notifyRef = useRef(notify)
  const threadRef = useRef(null)

  selectedRef.current = selectedId
  notifyRef.current = notify

  const loadConversations = useCallback(async () => {
    const { data, error: err } = await sb
      .from('conversations')
      .select('*')
      .order('last_message_at', { ascending: false })
      .limit(300)
    if (err) setError(err.message)
    else setConversations(data)
    setLoading(false)
  }, [])

  const loadMessages = useCallback(async (id) => {
    const { data, error: err } = await sb
      .from('messages')
      .select('*')
      .eq('conversation_id', id)
      .order('created_at')
    if (err) setError(err.message)
    else if (selectedRef.current === id) setMessages((prev) => mergeMessages(prev, data))
  }, [])

  // Live updates for the whole inbox.
  useEffect(() => {
    loadConversations()
    const channel = sb
      .channel(`inbox-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, (payload) => {
        if (payload.eventType === 'DELETE') {
          setConversations((list) => list.filter((c) => c.id !== payload.old.id))
          return
        }
        const row = payload.new
        setConversations((list) => [row, ...list.filter((c) => c.id !== row.id)]
          .sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at)))
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const msg = payload.new
        if (msg.conversation_id === selectedRef.current) setMessages((prev) => mergeMessages(prev, [msg]))
        if (msg.sender === 'visitor' && notifyRef.current && document.visibilityState !== 'visible') {
          try { new Notification('New chat message', { body: msg.body.slice(0, 120), tag: msg.conversation_id }) } catch (e) { /* ignore */ }
        }
      })
      // Live changes start a moment after the channel joins: catch up once they are on.
      .on('system', {}, (event) => {
        if (event && event.extension === 'postgres_changes' && event.status === 'ok') {
          loadConversations()
          if (selectedRef.current) loadMessages(selectedRef.current)
        }
      })
      .subscribe((status) => { if (status === 'SUBSCRIBED') loadConversations() })

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      loadConversations()
      if (selectedRef.current) loadMessages(selectedRef.current)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      sb.removeChannel(channel)
    }
  }, [loadConversations, loadMessages])

  useEffect(() => {
    setMessages([])
    setError('')
    if (selectedId) loadMessages(selectedId)
  }, [selectedId, loadMessages])

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, [messages])

  const waitingCount = conversations.filter(isWaiting).length
  useEffect(() => {
    document.title = `${waitingCount ? `(${waitingCount}) ` : ''}Chat inbox | CodeHelio`
  }, [waitingCount])

  const visible = useMemo(
    () => conversations.filter((c) => filter === 'all' || c.status === filter),
    [conversations, filter],
  )
  const selected = conversations.find((c) => c.id === selectedId)

  const sendReply = async (e) => {
    e.preventDefault()
    if (!reply.trim() || !selected || sending) return
    setSending(true)
    setError('')
    const { data, error: err } = await sb
      .from('messages')
      .insert({ conversation_id: selected.id, sender: 'admin', body: reply.trim() })
      .select()
      .single()
    if (err) setError(err.message)
    else {
      setReply('')
      setMessages((prev) => mergeMessages(prev, [data]))
    }
    setSending(false)
  }

  const setStatus = async (status) => {
    const { error: err } = await sb.from('conversations').update({ status }).eq('id', selected.id)
    if (err) setError(err.message)
  }

  const enableNotifications = async () => {
    if (typeof Notification === 'undefined') return
    const result = await Notification.requestPermission()
    setNotify(result === 'granted')
  }

  return (
    <div className={`adm ${selected ? 'adm--thread' : ''}`}>
      <header className="adm__bar">
        <img src={Logo} alt="CodeHelio" className="adm__barlogo" />
        <span className="adm__bartitle">Chat inbox</span>
        <div className="adm__barright">
          {typeof Notification !== 'undefined' && !notify && (
            <button type="button" className="adm__link" onClick={enableNotifications}>Turn on alerts</button>
          )}
          <span className="adm__me">{session.user.email}</span>
          <button type="button" className="adm__link" onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </header>

      <div className="adm__body">
        <aside className="adm__list">
          <div className="adm__tabs" role="tablist">
            {['open', 'closed', 'all'].map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={filter === f ? 'is-active' : ''}
                onClick={() => setFilter(f)}
              >
                {f === 'open' ? `Open${waitingCount ? ` (${waitingCount})` : ''}` : f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          {loading && <p className="adm__empty">Loading...</p>}
          {!loading && visible.length === 0 && <p className="adm__empty">No {filter === 'all' ? '' : filter} chats yet.</p>}
          <ul>
            {visible.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`adm__item ${c.id === selectedId ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(c.id)}
                >
                  <span className="adm__itemtop">
                    {isWaiting(c) && <span className="adm__dot" aria-label="Waiting for reply" />}
                    <strong>{c.visitor_email}</strong>
                    <time>{formatTime(c.last_message_at)}</time>
                  </span>
                  <span className="adm__preview">
                    {c.last_sender === 'admin' ? 'You: ' : ''}{c.last_message_preview || ''}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="adm__thread">
          {!selected && <p className="adm__empty adm__empty--center">Pick a chat to read and reply.</p>}
          {selected && (
            <>
              <div className="adm__threadhead">
                <button type="button" className="adm__back" onClick={() => setSelectedId(null)} aria-label="Back to chats">
                  <i className="uil uil-arrow-left"></i>
                </button>
                <div className="adm__who">
                  <a href={`mailto:${selected.visitor_email}`}>{selected.visitor_email}</a>
                  <span>Started {formatTime(selected.created_at)}{selected.status === 'closed' ? ' · Closed' : ''}</span>
                </div>
                {selected.status === 'open'
                  ? <button type="button" className="adm__btn adm__btn--ghost" onClick={() => setStatus('closed')}>Close</button>
                  : <button type="button" className="adm__btn adm__btn--ghost" onClick={() => setStatus('open')}>Reopen</button>}
              </div>
              <div className="adm__messages" ref={threadRef}>
                {messages.map((m) => (
                  <div key={m.id} className={`adm__msg adm__msg--${m.sender}`}>
                    <p>{m.body}</p>
                    <time dateTime={m.created_at}>{formatTime(m.created_at)}</time>
                  </div>
                ))}
              </div>
              {error && <p className="adm__error" role="alert">{error}</p>}
              <form className="adm__reply" onSubmit={sendReply}>
                <label htmlFor="adm-reply" className="adm__sr">Reply</label>
                <textarea
                  id="adm-reply"
                  rows={2}
                  maxLength={2000}
                  placeholder="Write a reply. Enter sends, Shift+Enter adds a line."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      sendReply(e)
                    }
                  }}
                />
                <button type="submit" className="adm__btn" disabled={sending || !reply.trim()}>Send</button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(null)

  useEffect(() => {
    document.title = 'Chat inbox | CodeHelio'
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.appendChild(robots)
    if (!sb) return () => robots.remove()

    sb.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = sb.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => {
      subscription.unsubscribe()
      robots.remove()
    }
  }, [])

  const userId = session && session.user.id
  useEffect(() => {
    if (!userId) { setIsAdmin(null); return }
    sb.rpc('is_chat_admin').then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [userId])

  if (!sb) {
    return (
      <div className="adm__center">
        <div className="adm__card">
          <h1>Chat is not set up yet</h1>
          <p>Add the Supabase URL and anon key in src/config/supabase.js, then rebuild and deploy.</p>
        </div>
      </div>
    )
  }
  if (session === undefined || (session && isAdmin === null)) return <div className="adm__center"><p>Loading...</p></div>
  if (!session) return <Login />
  if (!isAdmin) {
    return (
      <div className="adm__center">
        <div className="adm__card">
          <h1>No access</h1>
          <p>{session.user.email} is not on the team list. Ask an admin to add you.</p>
          <button type="button" className="adm__btn" onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </div>
    )
  }
  return <Inbox session={session} />
}
