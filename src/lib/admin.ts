import "server-only";
import { redirect } from "next/navigation";
import { isAdmin } from "./auth";

/** Sends anyone who isn't a signed-in admin to the admin login. Every admin page and action calls this. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
