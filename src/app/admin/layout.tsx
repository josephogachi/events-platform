import { Shell } from "@/components/shell";
import { requireAdmin } from "@/lib/admin";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <Shell title="Admin" user={user.name} links={[["/admin", "Overview"], ["/admin/events", "Events"], ["/admin/users", "Users"], ["/admin/themes", "Themes"], ["/admin/requests", "Requests"], ["/dashboard", "My events"]]}>
      {children}
    </Shell>
  );
}