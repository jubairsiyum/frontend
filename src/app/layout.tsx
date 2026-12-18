import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProspectPilot — Evidence-First Client Acquisition",
  description: "Compliant B2B prospecting, demo generation, and CRM platform for DE & UK.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-zinc-50 text-zinc-900 antialiased">{children}</body>
    </html>
  );
}
