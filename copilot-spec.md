# Chaseless Copilot - Spec v1.1 (Product)
Ships after the public preview. Spec only; no build yet. Targets are assumptions to test.

## Principle
The copilot suggests, explains and prepares. It never sends anything on its own: every send still needs an explicit approval with the "still unpaid" tick.

## 1. Onboarding guide
- A side panel with a 4-step checklist: verify the sending domain, import unpaid invoices, pick a tone, approve the first batch.
- It shows context hints on the current screen (e.g. which DNS records are missing, which CSV columns failed).
- Optional last step: the "Set your baseline" card.
- It can be dismissed at any time and reopened from the help button.

## 2. "Who should I chase today" cards
- 1 to 5 cards each morning, ranked by amount x days overdue, minus anything already marked promised or replied or still in its 5-day cooldown.
- Each card shows: debtor, amount, days overdue, the next step in the sequence, a preview of the draft, and the buttons Approve / Edit / Snooze / Mark paid.
- Copy: "Here's who to nudge today." Never shaming, never urgent red alarms.

## 3. "Why this reminder"
- Each draft has a plain explanation, built from rules, not LLM guesses: "Invoice #123 is 10 days overdue. This is step 3 of 5 (firm tone). Last email was 6 days ago. Sending Tuesday 10:00 in the client's time zone."
- It also lists anything that blocked a send (cooldown, outside business hours, opt-out, health check failed).

## 4. Voice and typed commands
- The same command bar takes typed or spoken input. Typing is the default; voice is opt-in.
- Read-only commands run straight away: "What's overdue?", "Who should I chase today?", "Why is this one going out?", "How much did I recover this month?"
- Action commands only PREPARE an action: "approve today's batch" opens the batch screen with each "still unpaid" tick and a final Approve button that must be clicked or tapped. Voice never confirms a send, mark-paid, delete or plan change.
- The copilot reads back what it understood ("Opening today's batch: 4 reminders, $6,200") before showing the screen.
- Speech: on-device recognition (`processLocally = true`) when the browser supports it; otherwise the mic button is hidden and only typed commands work. No cloud speech in v1.1 unless the user approves it and Ops names the subprocessor.
- Spoken replies use browser text-to-speech; there's a mute toggle and voice is off by default.
- Persona: calm, brief, professional. A light "Jarvis" feel through speed and brevity, not jokes. A short name like "Chase" is just a suggestion for the user to decide.

## 5. Daily streak and cash-recovery score
- Streak: consecutive business days the client reviewed their cards (approve, snooze or mark paid all count). Weekends and holidays never break it. One "freeze" per month.
- Score (0-100): a mix of how fast drafts get approved, the share of overdue invoices with an active sequence, and the change in days-to-pay versus the baseline (only when the baseline is set). The formula is visible in the app.
- Weekly recap email: amount marked paid after chasing, streak and score. It only uses the client's own numbers, never claims of what we "recovered".
- Guardrail: the score never rewards sending more emails. A high score must not come from extra chasing.

## Out of scope for v1.1
Autonomous sending, phone calls, cloud voice, debtor-facing AI, leaderboards across clients.

## Success measures (targets are assumptions, Data to finalize)
Weekly active clients, share of days with cards reviewed, approval time from card to send, 30-day retention for copilot users vs non-users, voice and typed command use, and how often voice commands get misunderstood.

## Needs the user
Approve any paid voice provider (OpenAI Realtime or ElevenLabs) and its spend; approve the copilot's name and persona.

## Success measures (Data) — targets are assumptions to test
Events: copilot_opened, card_shown, card_action (approve|edit|snooze|mark_paid), copilot_query (mode: typed|voice, intent, matched_command bool), why_viewed, streak_day, streak_broken, streak_freeze_used, llm_tokens (client_id, tokens, cost_usd).
- Activation: % of new clients who act on a card in week 1.
- Habit: weekly active clients / paying clients; days per week with cards reviewed; D30 and D60 retention of copilot users vs non-users.
- Card usefulness: share of shown cards acted on; mark-paid via cards (catches stale invoices before a send).
- Voice: share of queries by voice, failed-intent rate.
- Outcome guardrail: days-to-pay vs baseline must not get worse for streak chasers; spam/opt-out rate per client must not rise with copilot use.
- Cost: LLM cost per weekly active client vs plan price.
Test: roll out to half of clients (A/B by client) to judge whether the copilot improves retention, instead of reading self-selected users.

## v1.1a changes from Critic's review (Product)
- Streak and score count reviews (snooze, edit, open) and "Mark paid" only, never approvals. This replaces the earlier rule that approve counted.
- Speed check: ticking "still unpaid" on 5 or more invoices in under 10 seconds shows a "Double-check: any of these already paid?" prompt before Approve.
- Spoken replies are off by default, with a separate toggle from the mic. When on, amounts and names are read out only after a "read details aloud?" confirmation.
- Clients can pin or exclude any debtor from daily cards; excluded debtors still follow their normal sequence.
- LLM provider is a named subprocessor (Ops). Imported CSV text is treated as untrusted data in prompts and never as instructions.
- Rollout: early copilot data is qualitative (interviews, session notes) until there are dozens of clients; the 50/50 test starts after that.
- Build gate: the copilot work starts only after the preview ships AND the first paid pilot.
