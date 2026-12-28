import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Events platform", description: "Event pages, invitations and contributions" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
