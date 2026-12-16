# Referral invites

Invite a friend, both earn **+200 XP** when the friend finishes their first
lesson.

## How it works

1. Every learner has a personal invite code (`profiles.referral_code`),
   shown in the **Invite friends** card on the Profile page (compact copy
   on the Dashboard): copy link, device share sheet, WhatsApp, Facebook.
   The link is `https://hangul60.pages.dev/?ref=CODE`.
2. Opening the link stores the code in the visitor's `localStorage`
   (`hangul60:referral-code`) before auth renders, so it survives
   landing → sign-up → email confirmation. The sign-up page shows an
   "invited by a friend" note while a code is stored.
3. After sign-up the app registers the claim (`claim_referral` RPC,
   status `pending`).
4. When the friend completes their first lesson, the app calls
   `grant_referral_reward`. The server verifies a completed lesson in
   `user_progress` itself, then credits +200 XP to **both** learners'
   `daily_activity` ledger in one transaction — so totals, levels and
   the Rewards Shop all see it like any other XP.

## Anti-abuse (all server-side, migration `0016_referrals.sql`)

- One reward per invited user ever (`referrals.referred_id` is unique).
- Self-referral rejected (RPC check + table constraint).
- No payout before a real completed first lesson exists in the database.
- Claims only register for accounts created within the last 30 days, so
  established learners cannot retro-claim each other.
- Invite codes cannot be edited through the profiles API (trigger).
- `referrals` is read-only through the API; only the security-definer
  RPCs (`get_referral_info`, `claim_referral`, `grant_referral_reward`)
  write. The client can never grant XP.

## Switching it on

Run `supabase/migrations/0016_referrals.sql` once in the Supabase
Dashboard → SQL Editor (idempotent; backfills codes for existing
learners). Until then the app degrades gracefully: the invite card shows
"switching on soon", no link is offered, and any captured `?ref=` code
stays stored on the device and is claimed on a later visit once the
migration is live.
