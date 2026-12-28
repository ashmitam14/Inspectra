import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafeClaim Investigator — AI-Powered Insurance Claim Evidence Desk",
  description:
    "Evidence-based motor insurance investigation workstation. Trace every finding and every rupee to a photo, document line, or policy clause.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-canvas text-ink antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
