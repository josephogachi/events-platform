import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Events platform", description: "Event pages, invitations and contributions" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600&family=Fraunces:opsz,wght@9..144,500&display=swap" />
        {children}
      </body>
    </html>
  );
}