// Contact form settings.
//
// The form sends enquiries with EmailJS (https://www.emailjs.com, free plan: 200 emails/month).
// EmailJS holds the Gmail connection, so no Gmail password is ever in this code.
// These three values are public by design and safe to commit. Fill them in from your
// EmailJS dashboard, or set them at build time with the matching REACT_APP_ variables.
//
// Until they are filled in, the form opens the visitor's own email app instead.

export const EMAILJS_SERVICE_ID = process.env.REACT_APP_EMAILJS_SERVICE_ID || ''  // Email Services, e.g. 'service_abc123'
export const EMAILJS_TEMPLATE_ID = process.env.REACT_APP_EMAILJS_TEMPLATE_ID || '' // Email Templates, e.g. 'template_xyz789'
export const EMAILJS_PUBLIC_KEY = process.env.REACT_APP_EMAILJS_PUBLIC_KEY || ''   // Account > General > Public Key

export const emailjsConfigured = Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY)
