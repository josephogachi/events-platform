"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icons: Record<string, string> = {
  "/dashboard": "M3 11l9-8 9 8v10H3z",
  "/dashboard/new": "M12 5v14M5 12h14",
  "/admin": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  "/admin/events": "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  "/admin/users": "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 16-5 16 0",
};

export function Nav({ links }: { links: [string, string][] }) {
  const path = usePathname();
  return (
    <nav className="order-last flex w-full gap-2 overflow-x-auto md:order-none md:flex-col">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 hover:bg-white/10 aria-[current=page]:bg-(--sun) aria-[current=page]:font-semibold aria-[current=page]:text-(--ink)">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={icons[href] ?? "M5 12h14"} /></svg>
          {label}
        </Link>
      ))}
    </nav>
  );
}