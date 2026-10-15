// PREVIEW_MODE=1: banner on every page, public sign-up disabled, admin password must come from ADMIN_PASSWORD.
export const isPreview = () => ['1', 'true'].includes(String(process.env.PREVIEW_MODE || '').toLowerCase());
export const PREVIEW_BANNER = 'Preview — test data only, no real emails are sent, checkout is off';
