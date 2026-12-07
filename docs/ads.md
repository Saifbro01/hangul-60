# Ad revenue (optional)

The app ships **ad-free by default**. Nothing renders and no third-party
scripts are loaded unless you explicitly configure a Google AdSense client id
and slot ids, and (for any visitor) advertising consent is granted.

## What is implemented
- `AdSlot` component with three responsive placements:
  - `dashboard` — Dashboard page, end.
  - `lesson` — Lesson page, end.
  - `profile` — Profile page.
- No ads inside practice/exercises/quizzes, or in Korean audio lessons.
- `AdConsentBanner` — first-visit choice (Accept/Reject); choice saved in
  localStorage key `hangul60:adsConsent`. Ads render only after Accept.
- Learning progress, XP, streaks, saved words, profile data are untouched.

## AdSense setup
1. **Apply** for Google AdSense for your site; the site needs approval
   (content quality, original content, sufficient traffic, policy compliance).
2. **Verify** your site. AdSense gives you a `ca-pub-XXXX` client id. Put it in:
   `VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX`
   Rebuild + redeploy (VITE_* values are public in the JS bundle).
   - Verification can also require adding a meta tag or `ads.txt`. `ads.txt`
     at the site root should contain:
     `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec09435f5`
     (AdSense provides the exact publisher id; do not commit a fake id.)
3. **Create responsive Display ad units** in AdSense; note each numeric slot
   id and set:
   - `VITE_ADSENSE_SLOT_DASHBOARD`
   - `VITE_ADSENSE_SLOT_LESSON`
   - `VITE_ADSENSE_SLOT_PROFILE`
   Any placement without a slot id stays empty.
4. **Privacy/consent.** AdSense uses third-party ads/cookies. Keep the
   consent banner; check whether your audiences need extra GDPR/CCPA/CMP
   consent or a privacy-policy update. Bangladeshi users still get the same
   choice here; this is not legal advice.
5. **Ads.txt** + privacy policy + a way for users to change consent
   (clear `hangul60:adsConsent`, or re-show the banner) as required.

## Honest expectations
- No income without real ad ids + AdSense approval + visitors/impressions.
- Ad revenue is **not guaranteed**; earnings depend on traffic, region,
  content, advertiser demand, ad blockers and policy standing. Bangladesh CPM
  is often lower than US/EU traffic.
- Simplest test order: ship clean ad-free app → get real users → satisfy
  AdSense policy → enable one slot → review earnings before adding more.
- Consider **Ezoic / Media.net / Adsterra** later only if AdSense rejects or
  fill/earnings are poor; avoid intrusive popunder ads that hurt trust.

## Alternative ad-only income if AdSense cannot approve
- Put **affiliate links** (Korean courses, TOPIK prep, Korea study guides)
  in articles/lessons — no ad server needed, but you need traffic.
- Sell **sponsorships** to Korean academies / Korean culture programs.
- No paid npm packages are added; this integration is optional.
