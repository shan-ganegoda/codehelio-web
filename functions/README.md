# Contact mailer Cloud Function (optional, not deployed)

The website currently sends the contact form with a free **Google Apps Script** web app
(see `apps-script/`). This folder holds an alternative that sends through Gmail SMTP
from a Firebase Cloud Function. It needs the **Blaze** (pay-as-you-go) plan, so it is not
part of `firebase.json` yet.

To switch to it later:

1. Upgrade the `codehelioweb` project to Blaze.
2. Create a Google App Password for hr.codehelio@gmail.com and set the secrets:
   `firebase functions:secrets:set GMAIL_USER` and `firebase functions:secrets:set GMAIL_APP_PASSWORD`
3. Add to `firebase.json`:
   - under `hosting.rewrites`, before the `**` rule:
     `{ "source": "/api/contact", "function": { "functionId": "contact", "region": "asia-southeast1" } }`
   - at the top level:
     `"functions": [{ "source": "functions", "codebase": "default", "ignore": ["node_modules", ".git", "*.local", "test.js"] }]`
4. Change the contact form to POST `{ email, message, website }` to `/api/contact`.
5. `cd functions && npm install && npm test`, then `firebase deploy`.
