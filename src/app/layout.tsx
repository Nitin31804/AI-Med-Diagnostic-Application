import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AetherMed Pro — Hospital Management Platform",
  description: "AI-powered hospital management system with Google Gemini intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="bg-red-600 text-white text-center py-2 px-4 text-xs font-bold sticky top-0 z-50">
          ⚠️ LEGAL DISCLAIMER: This AI system is for informational purposes only and is not FDA approved as a Medical Device (SaMD). It is not a substitute for professional medical advice, diagnosis, or treatment. Do not input personally identifiable health information (PHI).
        </div>
        {children}
      </body>
    </html>
  );
}
