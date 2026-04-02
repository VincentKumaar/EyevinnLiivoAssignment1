import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Post-Mortem Desk",
  description: "Generate startup post-mortems quickly with structured, editorial-ready drafts."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
