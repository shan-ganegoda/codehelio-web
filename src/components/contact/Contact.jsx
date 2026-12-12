import React, { useState } from 'react'
import './Contact.css'

import Logo from '../../assets/1Artboard/CodeHelio_Logo_light.webp'

// Contact details shown on the site.
const EMAIL = 'hr.codehelio@gmail.com'
const PHONE_DISPLAY = '+94 71 396 6621'
const PHONE_INTL = '94713966621'
const WHATSAPP_URL = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent('Hi CodeHelio, I would like to discuss a project.')}`

// Enquiries are sent by the `contact` Cloud Function (functions/index.js), which emails them
// through Gmail SMTP. Firebase Hosting routes /api/contact to it. For local testing against the
// emulator or a deployed function, set REACT_APP_CONTACT_ENDPOINT in .env.local.
const CONTACT_ENDPOINT = process.env.REACT_APP_CONTACT_ENDPOINT || '/api/contact'

const Contact = () => {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot: real visitors never see or fill this
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorText, setErrorText] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || !email.trim()) return

    setStatus('sending')
    setErrorText('')
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, message, website }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        setErrorText(data.error || '')
        throw new Error(`Contact endpoint returned ${res.status}`)
      }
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
            {status === 'error' && (
              <>{errorText || 'Sorry, that did not send.'} Please email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or message us on WhatsApp.</>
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
