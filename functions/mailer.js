// Pure helpers for the contact form, kept separate from index.js so they can be tested
// without Firebase.

const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const MAX_MESSAGE = 5000;

function validate(body) {
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const honeypot = typeof body?.website === 'string' ? body.website.trim() : '';

  if (honeypot) return { ok: false, spam: true };
  if (!EMAIL_RE.test(email) || email.length > 254) return { ok: false, error: 'Please enter a valid email address.' };
  if (message.length < 5) return { ok: false, error: 'Please tell us a little about your project.' };
  if (message.length > MAX_MESSAGE) return { ok: false, error: `Please keep your message under ${MAX_MESSAGE} characters.` };
  return { ok: true, email, message };
}

function buildMail({ from, to, email, message, ip, userAgent }) {
  return {
    from: `"CodeHelio website" <${from}>`,
    to,
    replyTo: email,
    subject: `New project enquiry from ${email}`,
    text: [
      `From: ${email}`,
      '',
      message,
      '',
      '---',
      `Sent from the contact form on codehelio.com`,
      ip ? `IP: ${ip}` : null,
      userAgent ? `Browser: ${userAgent}` : null,
    ].filter((l) => l !== null).join('\n'),
  };
}

// Very small per-instance rate limit: at most LIMIT requests per IP per WINDOW_MS.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map();

function rateLimited(ip, now = Date.now()) {
  if (!ip) return false;
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

module.exports = { validate, buildMail, rateLimited, MAX_MESSAGE };
