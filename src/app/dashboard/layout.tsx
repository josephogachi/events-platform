import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";

export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links: [string, string][] = [["/dashboard", "My events"], ["/dashboard#new", "New event"]];
  if (await isAdmin(user.id)) links.push(["/admin", "Admin"]);
  return <Shell title="My events" links={links}>{children}</Shell>;
}