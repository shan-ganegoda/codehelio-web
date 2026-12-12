# Contact form mailer (Google Apps Script)

The website's contact form posts to a free Google Apps Script web app that emails
enquiries to hr.codehelio@gmail.com. No passwords or paid plans are involved.

## Set up (once, about 5 minutes)

1. Sign in to Google as **hr.codehelio@gmail.com** and open https://script.google.com.
2. **New project**, name it "CodeHelio contact form".
3. Replace the contents of `Code.gs` with this folder's `Code.gs`, then **Save**.
4. In the function dropdown choose `testSend` and click **Run**. Allow the permissions
   (if Google says the app isn't verified: **Advanced** > **Go to CodeHelio contact form**).
   You should get a test email in your Inbox, labelled "Website enquiries".
5. **Deploy** > **New deployment** > type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
6. Put that URL in `src/config/contact.js` (`CONTACT_SCRIPT_URL`), build and deploy the site.

## Updating the script later

Edit `Code.gs`, then **Deploy** > **Manage deployments** > edit (pencil) > Version: **New version** > **Deploy**.
This keeps the same URL.
