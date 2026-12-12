// Contact form mailer for codehelio.com.
//
// Sends enquiries from the website through Gmail SMTP using a Google App Password.
// The credentials are stored as Firebase secrets, never in the website code:
//   firebase functions:secrets:set GMAIL_USER          (e.g. hr.codehelio@gmail.com)
//   firebase functions:secrets:set GMAIL_APP_PASSWORD  (16-character Google App Password)
// Optional: set CONTACT_TO in functions/.env to send enquiries to a different inbox.
//
// Firebase Hosting rewrites POST /api/contact to this function (see firebase.json).

const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const nodemailer = require('nodemailer');
const { validate, buildMail, rateLimited } = require('./mailer');

const GMAIL_USER = defineSecret('GMAIL_USER');
const GMAIL_APP_PASSWORD = defineSecret('GMAIL_APP_PASSWORD');
const CONTACT_TO = defineString('CONTACT_TO', { default: '' });

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: GMAIL_USER.value(), pass: GMAIL_APP_PASSWORD.value() },
    });
  }
  return transporter;
}

exports.contact = onRequest(
  {
    region: 'asia-southeast1',
    secrets: [GMAIL_USER, GMAIL_APP_PASSWORD],
    cors: ['https://codehelio.com', 'https://www.codehelio.com', 'https://codehelioweb.web.app', 'https://codehelioweb.firebaseapp.com', /localhost:\d+$/],
    maxInstances: 3,
    memory: '256MiB',
    timeoutSeconds: 30,
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).json({ ok: false, error: 'Method not allowed' });
      return;
    }

    const ip = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();
    if (rateLimited(ip)) {
      res.status(429).json({ ok: false, error: 'Too many messages. Please try again later or email us directly.' });
      return;
    }

    const result = validate(req.body);
    if (result.spam) {
      // Pretend success so bots don't retry.
      res.json({ ok: true });
      return;
    }
    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.error });
      return;
    }

    const from = GMAIL_USER.value();
    const to = CONTACT_TO.value() || from;
    try {
      await getTransporter().sendMail(
        buildMail({ from, to, email: result.email, message: result.message, ip, userAgent: req.get('user-agent') })
      );
      res.json({ ok: true });
    } catch (err) {
      logger.error('Failed to send contact email', { message: err.message, code: err.code });
      res.status(502).json({ ok: false, error: 'We could not send your message right now.' });
    }
  }
);
