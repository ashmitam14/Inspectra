import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inspectra — Motor claim review",
  description:
    "Review motor insurance claims by linking every photo, invoice line, and policy rule.",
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
