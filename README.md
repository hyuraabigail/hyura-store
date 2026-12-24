# HYURA STORE

## Setup
1. Create a project at supabase.com. In **SQL Editor**, run `supabase/schema.sql`.
2. In Google Cloud Console, create an OAuth client (type: Web application). Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. In Supabase, **Authentication > Providers > Google**: enable it and paste the Client ID and Secret (the secret stays in Supabase only).
4. **Authentication > URL Configuration**: set Site URL and add `http://localhost:5173` (and later your live domain) to Redirect URLs.
5. Copy `.env.example` to `.env`. Fill in the Project URL and the anon/publishable key. Never use the `service_role` key here.
6. Edit `src/config/store.js`: `whatsappNumber` (digits only, starting with the country code) and each product's `url` (full `https://` address), name and description.
7. Run `npm install`, then `npm run dev`.

## Make yourself admin
Log in once on the website, then run this in SQL Editor with your Google email:

    insert into public.admins (user_id)
    select id from auth.users where email = 'YOUR_ADMIN_GOOGLE_EMAIL';

Reload the site, then open Profile > Admin Dashboard.

## Deploy (Vercel or Netlify)
Import the repository, build command `npm run build`, output `dist`, add both `VITE_` variables, then add the live URL in step 4. Publish the Google OAuth consent screen so the public can log in.
