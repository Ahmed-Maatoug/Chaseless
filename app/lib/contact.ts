'use server';
import { db, limited } from '@/lib/server';
import { logEvent } from '@/lib/core.mjs';
import { redirect } from 'next/navigation';
/** Contact form: stored in the DB only (contact_messages). No email is sent to anyone. */
export async function submitContact(fd: FormData) {
  const name = String(fd.get('name') || '').trim().slice(0, 120);
  const email = String(fd.get('email') || '').trim().toLowerCase().slice(0, 200);
  const message = String(fd.get('message') || '').trim().slice(0, 4000);
  const plan = String(fd.get('plan') || '').replace(/[^a-z]/g, '').slice(0, 20) || null;
  if (await limited('waitlist', 'contact')) redirect('/contact?e=rate#form');
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 5) redirect(`/contact?e=invalid${plan ? `&plan=${plan}` : ''}#form`);
  db.exec('CREATE TABLE IF NOT EXISTS contact_messages(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, plan TEXT, message TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP)');
  db.prepare('INSERT INTO contact_messages(name,email,plan,message) VALUES(?,?,?,?)').run(name, email, plan, message);
  logEvent(db, null, 'contact_submitted', { plan: plan || 'none' });
  redirect('/contact?sent=1#form');
}
