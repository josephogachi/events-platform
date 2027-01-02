"use client";

import { useEffect, useState } from "react";

export function Countdown({ to }: { to: number }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = now ? Math.max(0, Math.floor((to - now) / 1000)) : 0;
  const parts = [["Days", left / 86400], ["Hours", (left / 3600) % 24], ["Minutes", (left / 60) % 60], ["Seconds", left % 60]] as const;
  return (
    <div className="mx-auto grid max-w-xl grid-cols-4 gap-3">
      {parts.map(([label, value]) => (
        <div key={label} className="border border-white/25 py-4">
          <p className="text-3xl md:text-4xl">{now ? Math.floor(value) : "–"}</p>
          <p className="text-xs uppercase tracking-widest text-white/70">{label}</p>
        </div>
      ))}
    </div>
  );
}