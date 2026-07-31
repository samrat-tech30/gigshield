# GigShield Supabase Setup

## Connected Project

- Project name: `gig shield`
- Project ref: `bsiipbxdfsieplhezyxz`
- API URL: `https://bsiipbxdfsieplhezyxz.supabase.co`
- Region: `ap-northeast-1`

## Environment Variables

Use these in `.env.local` for a browser/client app:

```env
NEXT_PUBLIC_SUPABASE_URL=https://bsiipbxdfsieplhezyxz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzaWlwYnhkZnNpZXBsaGV6eXh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0NzgyOTgsImV4cCI6MjEwMTA1NDI5OH0.8ECa5kB6bkwMq1Zs75JEy7HP0qm-cGL2Hxbtw22Si_8
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_NChHirD6GQz8totb1gq7hA_AJUVkPeI
```

Note: prefer the publishable key for new Supabase clients when your framework and Supabase SDK support it.

## Database Tables

The following public tables were created and verified:

- `profiles`
- `jobs`
- `community_fares`

Row Level Security is enabled on all three tables.

`community_fares` has been seeded with 40 synthetic fare reports:

- 20 delivery rows
- 20 ride rows
- Distances span roughly 1 km to 15 km
- Fares vary around the target rate guidelines

## Advisor Status

Security advisor: clean.

Performance advisor: one expected informational warning for the new `jobs_user_id_idx` index being unused. This should clear naturally after the app starts querying jobs by `user_id`.

## Auth Notes

The Supabase MCP tools did not expose the Email/Password provider toggle. Supabase hosted projects usually enable email/password auth by default, but confirm it in the dashboard:

1. Open the Supabase Dashboard.
2. Select project `gig shield`.
3. Go to Authentication -> Providers.
4. Open Email.
5. Ensure the Email provider is enabled.

## Protected Route Plan

When app files are added, wire protected routes around Supabase session state:

1. Create a Supabase client from the URL and public key.
2. Add sign up, sign in, and sign out actions using Supabase Auth.
3. Gate private pages by checking the current session.
4. Redirect unauthenticated users to the login page.
5. Use authenticated reads/writes for `profiles` and `jobs`; RLS will restrict users to their own rows.
6. Allow public reads from `community_fares`.
