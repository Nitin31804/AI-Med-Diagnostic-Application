import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AetherMed Pro — Hospital Management Platform",
  description: "AI-powered hospital management system with Google Gemini intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
