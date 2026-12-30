"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ links }: { links: [string, string][] }) {
  const path = usePathname();
  return (
    <nav className="flex overflow-x-auto md:flex-col md:py-3">
      {links.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href || (href === "/dashboard" && path.startsWith("/dashboard/events")) ? "page" : undefined}
          className="whitespace-nowrap border-transparent px-4 py-2 text-slate-300 hover:text-white max-md:border-b-2 md:border-l-4 aria-[current=page]:border-orange-500 aria-[current=page]:bg-white/10 aria-[current=page]:text-white">
          {label}
        </Link>
      ))}
    </nav>
  );
}