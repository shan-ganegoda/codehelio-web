# Live chat setup (Supabase, free plan)

The contact section on the site is a live chat. Visitors type their project and email as before;
the team reads and replies at **codehelio.com/admin**, and the reply shows up in the visitor's chat
straight away. Each new chat also sends the usual enquiry email through the Apps Script, so a chat
is never missed when nobody has the inbox open.

Until steps 1 to 5 are done, the site keeps working as the plain email form.

## 1. Create the project

1. Sign in at https://supabase.com and create a new project (Free plan). Pick the region closest
   to your visitors (for Sri Lanka, Singapore or Mumbai).
2. Save the database password somewhere safe. The site doesn't need it.

## 2. Create the tables

Open **SQL Editor → New query**, paste all of [`schema.sql`](schema.sql) and press **Run**.
It creates the tables, the security rules (each visitor sees only their own chat) and turns on
Realtime for them. It is safe to run again after changes.

## 3. Turn on anonymous sign-ins (for visitors)

**Authentication → Sign In / Providers → Allow anonymous sign-ins → on → Save.**
Visitors never see a sign-in; this just gives each browser its own private chat.

## 4. Add team members

1. **Authentication → Users → Add user → Create new user.** Enter the team member's email and a
   password, and tick **Auto confirm user**.
2. In **SQL Editor**, run this with their email:

   ```sql
   insert into public.chat_admins (user_id)
   select id from auth.users where email = 'hr.codehelio@gmail.com';
   ```

To remove someone: `delete from public.chat_admins where user_id = (select id from auth.users where email = '...');`

## 5. Connect the site

In **Project Settings → API Keys** (or **Data API**), copy:

- the **Project URL** (looks like `https://abcd1234.supabase.co`)
- the **anon** / **publishable** key

Put them in `.env.production.local` (not committed) in the project folder:

```
REACT_APP_SUPABASE_URL=https://abcd1234.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Or paste them straight into `src/config/supabase.js`. Both are public by design: the security
rules decide what anyone can read. **Never use the `service_role` / secret key in the site.**

Then build and deploy as usual:

```
npm run build
firebase deploy --only hosting
```

## Using the inbox

- Go to https://codehelio.com/admin and sign in.
- Chats waiting for a reply have an orange dot, and the tab title shows how many.
- **Turn on alerts** shows a desktop notification for new messages while the inbox is open in a
  background tab.
- **Close** a chat when it's done. If the visitor writes again, it reopens by itself.
- The visitor's email is a link, so you can also reply by email if they've left the site.

## Free plan limits worth knowing

- Free projects are **paused after 7 days with no activity**. Any visit to the chat or the
  inbox counts as activity; if it does pause, press **Restore** in the Supabase dashboard.
- Limits (500 MB database, 200 concurrent Realtime connections, 2 million Realtime messages a
  month) are far above what a contact chat needs.
- Spam limits built into the database: 10 messages a minute and 5 new chats a day per visitor,
  2,000 characters per message.
