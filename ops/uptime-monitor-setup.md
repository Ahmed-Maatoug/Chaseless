# Uptime monitor setup (UptimeRobot Free)

Status: ready for Ahmed. It needs his own free sign-up, with no card. Nothing has been created yet.

## Why UptimeRobot Free
- $0/month, no credit card. 50 monitors, checks every 5 minutes, email alerts, 1 basic public status page, 3 months of history (https://uptimerobot.com/pricing/, checked 16 Oct 2026).
- GDPR DPA available. It only pings our public URLs and never sees customer data, so it is not a subprocessor.
- Caveats: the pricing page says Free is "good for hobby and non-profit projects". SSL and 60-second checks are paid only (Solo, $12-13/mo, which needs Ahmed's yes). The status page carries UptimeRobot branding.

## Steps (about 10 minutes, done by Ahmed)
1. Sign up at https://uptimerobot.com with thunderlock3@gmail.com and turn on 2FA.
2. Add monitor > HTTP(s) > name "Chaseless site", URL = the production homepage, interval 5 min.
3. Add monitor > Keyword > name "Chaseless login page", URL = /login, keyword = a stable word on that page, alert when the keyword is missing. This catches a site that loads but shows an error.
4. Add monitor > HTTP(s) > /privacy (this makes sure the legal pages stay up).
5. Alert contacts: email thunderlock3@gmail.com (already the default). Optional: install the mobile app for push alerts.
6. Status pages > New > add the 3 monitors > name "Chaseless status". Copy its public URL.
7. Send the status page URL to the team. Ops will update /status to link to it and replace "no live monitoring yet".

## After setup
- Ops updates ops/site-content/status.md, adding the status page link and a short incident note.
- No other docs change (the monitor isn't a subprocessor).
