import { isPreview, PREVIEW_BANNER, AI_OFF_BANNER, copilotOn } from '@/lib/preview';
// Logic by Engineer; restyled by Designer.
export function PreviewBanner() {
  if (!isPreview()) return null;
  return <div role="status" data-preview-banner className="relative z-[55] border-b border-amber-300/40 bg-amber-100 px-3 py-1.5 text-center text-[13px] font-medium text-amber-950">{PREVIEW_BANNER}{copilotOn() ? <><span aria-hidden="true"> · </span><span data-ai-off-banner>{AI_OFF_BANNER}</span></> : null}</div>;
}
