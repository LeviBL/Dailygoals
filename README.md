# Daily Goals

## Supabase Auth

Daily Goals uses email and password. Gameplay is also available to guests; scores and level progress stay in the current browser.

In Supabase **Authentication → URL Configuration**, allow `/auth/callback` and `/reset-password` on each app origin that will receive confirmation or recovery emails. Use each full URL, including the origin. Keep the Email provider enabled. If confirming emails for public sign-ups or offering password recovery to players outside the Supabase project team, configure custom SMTP; Supabase’s built-in mail service is for limited testing.
