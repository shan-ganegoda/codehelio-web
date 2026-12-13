import React, { useEffect, useRef, useState } from 'react'
import './Contact.css'
import { CONTACT_SCRIPT_URL } from '../../config/contact'
import useLiveChat from './useLiveChat'

import Logo from '../../assets/1Artboard/CodeHelio_Logo_light.webp'

// Contact details shown on the site.
const EMAIL = 'hr.codehelio@gmail.com'
const PHONE_DISPLAY = '+94 71 396 6621'
const PHONE_INTL = '94713966621'
const WHATSAPP_URL = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('Hi CodeHelio, I would like to discuss a project.')}`

const Contact = () => {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot: real visitors never see or fill this
  const [status, setStatus] = useState('idle') // idle | sending | sent | mailto | error
  const [errorText, setErrorText] = useState('')
  const chat = useLiveChat()
  const [reply, setReply] = useState('')
  const [chatSending, setChatSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const boxRef = useRef(null)

  // Keep the newest message in view.
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight
  }, [chat.messages])

  // Used when the mail script isn't set up or can't be reached: open the visitor's email app with their
  // message so the enquiry is never lost.
  const openMailApp = () => {
    const subject = encodeURIComponent('Project enquiry from codehelio.com')
    const body = encodeURIComponent(`${message}\n\nReply to: ${email}`)
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
    setStatus('mailto')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || !email.trim()) return

    // Spam trap: bots fill every field, people never see this one.
    if (website) {
      setStatus('sent')
      return
    }

    setStatus('sending')
    setErrorText('')

    // Live chat first: the visitor gets replies right here, and the team gets an email so a new
    // chat is never missed. If chat isn't set up or fails, fall through to the email form.
    if (chat.enabled) {
      try {
        await chat.start(email, message)
        if (CONTACT_SCRIPT_URL) {
          fetch(CONTACT_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              email,
              message: `[Live chat] ${message}\n\nReply in the inbox: ${window.location.origin}/admin`,
              website: '',
              page: window.location.href,
            }),
          }).catch(() => {})
        }
        setStatus('idle')
        setMessage('')
        return
      } catch (err) {
        // fall back to email below
      }
    }

    if (!CONTACT_SCRIPT_URL) {
      openMailApp()
      return
    }
    let data
    try {
      // text/plain keeps this a "simple" request, so the browser skips the CORS preflight
      // that Apps Script can't answer.
      const res = await fetch(CONTACT_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ email, message, website, page: window.location.href }),
      })
      data = await res.json()
    } catch (err) {
      // Script unreachable or not deployed: don't lose the enquiry.
      openMailApp()
      return
    }

    if (data && data.ok) {
      setStatus('sent')
      setMessage('')
      setEmail('')
    } else if (data && data.error) {
      setErrorText(data.error)
      setStatus('error')
    } else {
      openMailApp()
    }
  }

  const handleReply = async (e) => {
    e.preventDefault()
    if (!reply.trim() || chatSending) return
    setChatSending(true)
    setChatError('')
    try {
      await chat.send(reply)
      setReply('')
    } catch (err) {
      setChatError(err.message)
    } finally {
      setChatSending(false)
    }
  }

  const startOver = () => {
    chat.reset()
    setChatError('')
    setReply('')
  }

  const chatPanel = chat.conversation && (
    <div className="left__side chat">
      <h2 className="contact__title">Chat with CodeHelio</h2>
      <div className="chat__box" ref={boxRef} role="log" aria-live="polite" aria-label="Chat messages">
        {chat.messages.map((m) => (
          <div key={m.id} className={`chat__msg chat__msg--${m.sender}`}>
            <span className="chat__who">{m.sender === 'admin' ? 'CodeHelio' : 'You'}</span>
            <p>{m.body}</p>
            <time dateTime={m.created_at}>
              {new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </time>
          </div>
        ))}
        {chat.messages.length > 0 && chat.messages[chat.messages.length - 1].sender === 'visitor' && (
          <p className="chat__hint">
            Thanks! A member of our team will reply here soon. If you leave, we will reply
            to {chat.conversation.visitor_email}.
          </p>
        )}
      </div>
      <form className="action" onSubmit={handleReply}>
        <label htmlFor="chat-reply" className="visually-hidden">Your message</label>
        <input
          id="chat-reply"
          type="text"
          className="email chat__input"
          placeholder="Type a message"
          maxLength={2000}
          autoComplete="off"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
        />
        <button type="submit" className="button__send" aria-label="Send message" disabled={chatSending}>
          <i className="uil uil-message"></i>
        </button>
      </form>
      <p className="form__status" role="status">
        {chatError}
        {!chatError && (
          <button type="button" className="chat__restart" onClick={startOver}>Start a new chat</button>
        )}
      </p>
    </div>
  )

  return (
    <section className="contact__section" id="contact">
      <div className="contact__content">
        {chatPanel || (
        <form className="left__side" onSubmit={handleSubmit}>
          <h2 className="contact__title">Tell us about your project</h2>
          <div>
            <label htmlFor="contact-message" className="visually-hidden">Your message</label>
            <textarea
              id="contact-message"
              className="message__input"
              placeholder="What do you want to build? A rough idea, timeline and budget range helps."
              name="message"
              rows="10"
              cols="30"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>
          </div>
          <div className='action'>
            <label htmlFor="contact-email" className="visually-hidden">Your email</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              className="email"
              placeholder='Your email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="text"
              name="website"
              className="contact__hp"
              tabIndex="-1"
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
            <button type="submit" className="button__send" aria-label="Send message" disabled={status === 'sending'}>
              <i className="uil uil-message"></i>
            </button>
          </div>
          <p className="form__status" role="status">
            {status === 'sending' && 'Sending...'}
            {status === 'sent' && 'Thanks! We will reply within one business day.'}
            {status === 'mailto' && (
              <>Your email app should open with your message. Press send there, or email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</>
            )}
            {status === 'error' && (
              <>{errorText || 'Sorry, that did not send.'} Please email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or message us on WhatsApp.</>
            )}
          </p>
        </form>
        )}
        <div className="right__side">
          <div className="details">

             <a className="line" href={`mailto:${EMAIL}`}>
                 <span>{EMAIL}</span>
                 <div className='round'><i className="uil uil-envelope"></i></div>
             </a>
             <a className="line" href={`tel:+${PHONE_INTL}`}>
                 <span>{PHONE_DISPLAY}</span>
                 <div className='round'><i className="uil uil-phone-alt"></i></div>
             </a>
             <a className="line" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                 <span>Chat on WhatsApp</span>
                 <div className='round'><i className="uil uil-whatsapp"></i></div>
             </a>

          </div>
          <div className="logo">
              <img className='logo' src={Logo} alt="CodeHelio" />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
