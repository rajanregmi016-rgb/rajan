import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";

/** Cookie the browser keeps in step with the signed-in Supabase session (see AuthProvider). */
export const SESSION_COOKIE = "anl-at";

/** Owner emails from the ADMIN_EMAILS env var (comma separated). Empty list = nobody is admin. */
function ownerEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True only when the request carries a valid session for a verified owner email. */
export async function isAdmin(): Promise<boolean> {
  const owners = ownerEmails();
  const token = cookies().get(SESSION_COOKIE)?.value;
  const db = supabaseAdmin();
  if (!owners.length || !token || !db) return false;
  const { data, error } = await db.auth.getUser(token);
  const user = data?.user;
  if (error || !user?.email || !user.email_confirmed_at) return false;
  return owners.includes(user.email.toLowerCase());
}

/** Use at the top of every admin page and server action: anyone else gets a plain 404. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) notFound();
}
