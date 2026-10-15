'use server';
import { db, requireWriter, today } from '@/lib/server';
import { setInvoiceStatus } from '@/lib/core.mjs';
import { revalidatePath } from 'next/cache';
// Same call as the original dashboard form action; returns the core result so the UI can toast plan-limit errors.
export async function markInvoice(fd: FormData) {
  const u: any = await requireWriter();
  const r: any = setInvoiceStatus(db, u.id, Number(fd.get('id')), String(fd.get('status')), { promisedDate: String(fd.get('promised_date') || ''), today: today() });
  revalidatePath('/dashboard'); revalidatePath('/invoices');
  return r && typeof r === 'object' ? { ok: r.ok !== false, why: r.why } : { ok: r !== false };
}
