// Contact form settings.
//
// The form posts enquiries to a free Google Apps Script web app (see apps-script/), which
// emails them to hr.codehelio@gmail.com. Paste the web app URL (ends in /exec) below, or set
// REACT_APP_CONTACT_SCRIPT_URL at build time. The URL is public by design and safe to commit.
//
// Until it is filled in, or if the script can't be reached, the form opens the visitor's
// own email app instead so no enquiry is lost.

export const CONTACT_SCRIPT_URL = process.env.REACT_APP_CONTACT_SCRIPT_URL ||
  'https://script.google.com/macros/s/AKfycbw1vVL7kGnnZvL1nxtqntkQfnETenhKXB1JGlwUJ9R1tINqLS_NhPH3I2wcwZ2WibBz/exec'
