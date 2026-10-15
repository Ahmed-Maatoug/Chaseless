// Interface contract between Engineer (lib/, app/api) and Designer (components/). Agreed 2026-10-15.
// Implementations: lib/priorities.mjs, lib/insights.mjs, lib/copilot.mjs, lib/flags.mjs, components/copilot/use-voice.ts.
export type Money = { currency: string; amount: number };

export type CopilotActionType = 'open_batch_for_review' | 'open_draft' | 'confirm_draft';
/** confirm_draft: show `preview` and a "Save draft" button that POSTs {proposalId} to href (/api/copilot/drafts). Nothing is written until then. */
export type CopilotAction = { type: CopilotActionType; href: string; proposalId?: string; preview?: { subject: string; body: string } };
/** POST /api/copilot  body: CopilotRequest  → CopilotResponse (non-streaming). */
export type CopilotRequest = { message: string; mode?: 'typed' | 'voice' };
export type CopilotResponse = {
  reply: string;
  actions: CopilotAction[];
  cards?: PriorityCard[];
  /** Optional extension for voice: speech-safe summary (no names/amounts) and details spoken only after confirmation. */
  speech?: { summary: string; details: string };
  intent?: string;
  /** Which engine answered: 'llm' (provider in `provider`), 'rules' (fallback) or 'webllm'. */
  engine?: 'llm' | 'rules' | 'webllm';
  provider?: string;
};

export type VoiceState = {
  supported: boolean; listening: boolean; transcript: string; error?: string;
  start: () => void; stop: () => void;
  /** Keyboard push-to-talk: ignores event.repeat. */
  keyDown?: (e: { key: string; repeat: boolean; preventDefault: () => void }) => void; keyUp?: (e: { key: string }) => void;
};

export type PriorityCard = {
  invoiceId: number; /** The client's own invoice number (cite this; invoiceId is internal). */ invoiceNo: string; debtor: string; amount: number; currency: string;
  daysOverdue: number; score: number; reasons: string[]; pinned: boolean;
};

export type ForecastPoint = { date: string; currency: string; low: number; expected: number; high: number };
export type DebtorHealth = { debtor: string; score: number; band: 'good' | 'watch' | 'risk'; reasons: string[] };
export type TimelineItem = { at: string; type: string; label: string };
export type Win = { at: string; type: 'paid' | 'promise'; amount: number; currency: string; debtor: string };
export type Streak = { days: number; freezeAvailable: boolean; lastReviewAt: string | null };
export type DigestPreview = { weekOf: string; recovered: Money[]; overdue: Money[]; highlights: string[] };
export type Onboarding = { steps: { id: 'domain' | 'import' | 'tone' | 'first_batch' | 'baseline'; done: boolean }[]; sandbox: boolean };

export type FlagName = 'copilot' | 'voice' | 'priorities' | 'insights' | 'onboarding' | 'digest' | 'streak' | 'webllm' | 'forecast' | 'health' | 'wins';
export type ForecastMeta = { label: string; basis: { invoiceId: number; debtor: string; source: 'debtor_history' | 'client_baseline' | 'default' | 'promise'; expectedDate: string; earlyDate: string; lateDate: string }[] };

export interface ChaselessApi {
  getTodayCards(clientId: number): PriorityCard[];
  getForecast(clientId: number): ForecastPoint[];
  getClientHealth(clientId: number): DebtorHealth[];
  getDebtorTimeline(clientId: number, debtor: string): TimelineItem[];
  getWins(clientId: number): Win[];
  getStreak(clientId: number): Streak;
  getDigestPreview(clientId: number): DigestPreview;
  getOnboarding(clientId: number): Onboarding;
  isEnabled(flag: FlagName): boolean;
}
