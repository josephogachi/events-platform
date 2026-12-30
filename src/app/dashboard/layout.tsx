import { Shell } from "@/components/shell";
import { isAdmin } from "@/lib/admin";
import { requireUser } from "@/lib/auth";

export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links: [string, string][] = [["/dashboard", "Home"], ["/dashboard/new", "New event"], ["/dashboard/shared", "Shared with me"]];
  if (await isAdmin(user.id)) links.push(["/admin", "Admin"]);
  return <Shell title="My events" links={links} user={user.name}>{children}</Shell>;
}