import React, { useState } from 'react'
import './Contact.css'

import Logo from '../../assets/1Artboard/CodeHelio_Logo_light.webp'

// Contact details shown on the site.
const EMAIL = 'hr.codehelio@gmail.com'
const PHONE_DISPLAY = '+94 71 396 6621'
const PHONE_INTL = '94713966621'
const WHATSAPP_URL = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('Hi CodeHelio, I would like to discuss a project.')}`

// Set REACT_APP_FORMSPREE_ID (e.g. in .env.local or your hosting build settings) to the
// form id from https://formspree.io (the part after /f/). Without it, the form falls back
// to opening the visitor's email app with the message filled in, so no enquiry is lost.
const FORMSPREE_ID = process.env.REACT_APP_FORMSPREE_ID

const Contact = () => {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | mailto | error

  const openMailApp = () => {
    const subject = encodeURIComponent('Project enquiry from codehelio.com')
    const body = encodeURIComponent(`${message}\n\nReply to: ${email}`)
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || !email.trim()) return

    if (!FORMSPREE_ID) {
      openMailApp()
      setStatus('mailto')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, message, _subject: 'Project enquiry from codehelio.com' }),
      })
      if (!res.ok) throw new Error(`Formspree returned ${res.status}`)
      setStatus('sent')
      setMessage('')
      setEmail('')
    } catch (err) {
      setStatus('error')
    }
  }

  return (
    <section className="contact__section" id="contact">
      <div className="contact__content">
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
              <>Sorry, that did not send. Please email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or message us on WhatsApp.</>
            )}
          </p>
        </form>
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
