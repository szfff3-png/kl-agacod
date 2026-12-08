import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
const COOKIE = 'klagacod_admin';
function signature() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured');
  return createHmac('sha256', secret).update('kl-agacod-admin-session').digest('hex');
}
export function validAdminToken(value?: string) {
  if (!value) return false;
  const expected = signature();
  const a = Buffer.from(value); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function isAdmin() {
  const store = await cookies();
  return validAdminToken(store.get(COOKIE)?.value);
}
export const adminCookieName = COOKIE;
export function createAdminToken() { return signature(); }
