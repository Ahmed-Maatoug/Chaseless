// PREVIEW_MODE=1: banner on every page, public sign-up disabled, admin password must come from ADMIN_PASSWORD.
export const isPreview = () => ['1', 'true'].includes(String(process.env.PREVIEW_MODE || '').toLowerCase());
export const PREVIEW_BANNER = 'Preview — test data only, no real emails are sent, checkout is off';
// Demo deploy: waitlist off (VERCEL/DEMO_RESET or WAITLIST_DISABLED=1).
export const waitlistDisabled = () => process.env.WAITLIST_DISABLED === '1' || process.env.DEMO_RESET === '1' || process.env.VERCEL === '1';
// Shown inside the preview banner when the copilot may call the AI provider.
export const aiOn = () => process.env.COPILOT_LLM_ENABLED === '1' && ['gemini', 'groq'].includes(String(process.env.LLM_PROVIDER || '').toLowerCase()) && ['1', 'true'].includes(String(process.env.FLAG_COPILOT || '').toLowerCase());
export const AI_OFF_BANNER = 'Sample data, AI off: the copilot answers from built-in rules';
// Shown only when the copilot is on but no AI provider may be called.
export const copilotOn = () => ['1', 'true'].includes(String(process.env.FLAG_COPILOT || '').toLowerCase());
export const AI_BANNER = 'Sample data, AI on: copilot questions about this demo data are sent to Google Gemini';
// One-click "Try the demo" (shared sample account). Demo deploys only.
export const publicDemoLogin = () => process.env.DEMO_PUBLIC_LOGIN === '1' && (process.env.DEMO_RESET === '1' || process.env.VERCEL === '1') && !!process.env.DEMO_EMAIL;
