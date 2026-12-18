# Daily Goals

## Supabase Auth

Daily Goals uses email and password. Gameplay is also available to guests; scores and level progress stay in the current browser.

In the Supabase dashboard, go to **Authentication → Providers → Email**. Keep the Email provider enabled and turn **Confirm email** off. Supabase then creates a session immediately on successful sign-up, with no confirmation link required.

For password recovery, add the full `/reset-password` URL for each app origin under **Authentication → URL Configuration → Redirect URLs**. Configure custom SMTP for password reset emails to players outside the Supabase project team; the built-in mail service is for limited testing.
