const assert = require('assert');
const { validate, buildMail, rateLimited } = require('./mailer');

assert.deepStrictEqual(validate({ email: 'a@b.co', message: 'Need a booking system' }), { ok: true, email: 'a@b.co', message: 'Need a booking system' });
assert.strictEqual(validate({ email: 'nope', message: 'hello there' }).ok, false);
assert.strictEqual(validate({ email: 'a@b.co', message: 'hi' }).ok, false);
assert.strictEqual(validate({ email: 'a@b.co', message: 'x'.repeat(5001) }).ok, false);
assert.strictEqual(validate({ email: 'a@b.co', message: 'hello there', website: 'spam' }).spam, true);
assert.strictEqual(validate(undefined).ok, false);

const mail = buildMail({ from: 'me@gmail.com', to: 'me@gmail.com', email: 'c@d.com', message: 'Hello\nWorld', ip: '1.2.3.4' });
assert.strictEqual(mail.replyTo, 'c@d.com');
assert.ok(mail.text.includes('Hello\nWorld'));
assert.ok(!('html' in mail));

for (let i = 0; i < 5; i++) assert.strictEqual(rateLimited('9.9.9.9', 1000 + i), false);
assert.strictEqual(rateLimited('9.9.9.9', 2000), true);
assert.strictEqual(rateLimited('9.9.9.9', 1000 + 11 * 60 * 1000), false);

console.log('all contact mailer tests passed');
