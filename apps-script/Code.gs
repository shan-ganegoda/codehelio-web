/**
 * CodeHelio contact form mailer (Google Apps Script web app).
 *
 * Free: runs under the hr.codehelio@gmail.com Google account and sends with GmailApp,
 * so no passwords, secrets or paid plans are needed. Gmail allows about 100 emails a day
 * from Apps Script on a free account.
 *
 * Gmail only lets an account send from its own address, so the email can't truly come
 * "from" the visitor. Instead the visitor's address is the sender name, the Reply-To and
 * part of the subject, so hitting Reply answers them directly.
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
var LABEL_NAME = 'Website enquiries';       // Gmail label added to every enquiry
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

    sendEnquiry_(email, message, page);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'We could not send your message right now.' });
  }
}

function sendEnquiry_(email, message, page) {
  // A short reference makes the subject unique so we can find the thread afterwards.
  var ref = Utilities.getUuid().slice(0, 6);
  var subject = 'Website enquiry from ' + email + ' [#' + ref + ']';
  GmailApp.sendEmail(TO_EMAIL, subject,
    'From: ' + email + '\n\n' + message + '\n\n---\nSent from the contact form' + (page ? ' on ' + page : '') + '.\nReply to this email to answer ' + email + '.',
    { name: email + ' (via codehelio.com)', replyTo: email });

  // Mail an account sends to itself is filed under Sent only. Move it to the Inbox,
  // mark it unread and label it so new enquiries are easy to spot.
  for (var i = 0; i < 5; i++) {
    Utilities.sleep(1000);
    var threads = GmailApp.search('subject:"[#' + ref + ']" newer_than:1d', 0, 1);
    if (threads.length) {
      var label = GmailApp.getUserLabelByName(LABEL_NAME) || GmailApp.createLabel(LABEL_NAME);
      threads[0].moveToInbox().markUnread().addLabel(label);
      return;
    }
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
  sendEnquiry_('test.visitor@example.com', 'If you can read this in your Inbox, the contact form mailer works.', 'script editor test');
}
