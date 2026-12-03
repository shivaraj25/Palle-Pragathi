import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";
import { PanchayatProvider } from "@/context/PanchayatContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoTelugu = Noto_Sans_Telugu({
  variable: "--font-noto-telugu",
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Palle Pragathi | పల్లె ప్రగతి — AP Gram Panchayat Portal",
  description:
    "Bilingual Citizen Services, Welfare Schemes, Budget Transparency, and Panchayat Administration Portal for Palle Pragathi (Andhra Pradesh Gram Panchayats).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoTelugu.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <PanchayatProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </PanchayatProvider>
      </body>
    </html>
  );
}
