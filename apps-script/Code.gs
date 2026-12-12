/**
 * CodeHelio contact form mailer (Google Apps Script web app).
 *
 * Free: runs under the hr.codehelio@gmail.com Google account and sends with MailApp,
 * so no passwords, secrets or paid plans are needed. Gmail allows about 100 emails a day
 * from Apps Script on a free account.
 *
 * Setup: see apps-script/README.md. Deploy as a web app with
 *   Execute as: Me (hr.codehelio@gmail.com)
 *   Who has access: Anyone
 * and put the web app URL in src/config/contact.js.
 */

var TO_EMAIL = 'hr.codehelio@gmail.com';   // where enquiries are delivered
var MAX_MESSAGE = 5000;
var PER_SENDER_LIMIT = 3;                    // messages per sender email...
var PER_SENDER_WINDOW_SEC = 10 * 60;         // ...per 10 minutes
var GLOBAL_HOURLY_LIMIT = 30;                // all senders together, per hour
var EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var email = String(data.email || '').trim();
    var message = String(data.message || '').trim();
    var honeypot = String(data.website || '').trim();
    var page = String(data.page || '').slice(0, 300);

    // Spam trap: bots fill every field. Pretend success so they don't retry.
    if (honeypot) return json_({ ok: true });

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return json_({ ok: false, error: 'Please enter a valid email address.' });
    }
    if (message.length < 5) {
      return json_({ ok: false, error: 'Please tell us a little about your project.' });
    }
    if (message.length > MAX_MESSAGE) {
      return json_({ ok: false, error: 'Please keep your message under ' + MAX_MESSAGE + ' characters.' });
    }
    if (isRateLimited_(email)) {
      return json_({ ok: false, error: 'Too many messages. Please try again later or email us directly.' });
    }

    MailApp.sendEmail({
      to: TO_EMAIL,
      replyTo: email,
      name: 'CodeHelio website',
      subject: 'New project enquiry from ' + email,
      body: 'From: ' + email + '\n\n' + message + '\n\n---\nSent from the contact form' + (page ? ' on ' + page : '') + '.',
    });
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'We could not send your message right now.' });
  }
}

// Lets you open the web app URL in a browser to check it is deployed.
function doGet() {
  return json_({ ok: true, service: 'codehelio-contact' });
}

function isRateLimited_(email) {
  var cache = CacheService.getScriptCache();
  var senderKey = 'sender:' + email.toLowerCase();
  var hourKey = 'hour:' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');

  var sender = Number(cache.get(senderKey) || 0) + 1;
  var hour = Number(cache.get(hourKey) || 0) + 1;
  cache.put(senderKey, String(sender), PER_SENDER_WINDOW_SEC);
  cache.put(hourKey, String(hour), 3600);
  return sender > PER_SENDER_LIMIT || hour > GLOBAL_HOURLY_LIMIT;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to grant the "send email" permission and test delivery.
function testSend() {
  MailApp.sendEmail(TO_EMAIL, 'CodeHelio contact form test', 'If you can read this, the contact form mailer works.');
}
