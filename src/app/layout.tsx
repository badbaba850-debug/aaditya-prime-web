import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingBuddyPet } from "@/components/FloatingBuddyPet";

export const metadata: Metadata = {
  title:
    "Aaditya Prime | Padho Prime. Jeeto Prime. — Free JEE Main + Advanced & NEET Mock Tests",
  description:
    "Free JEE Main + Advanced & NEET Mock Test Series with Real NTA CBT Interface, Instant Result, Test IQ Report, Estimated AIR Rank, and Subject-wise Analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="relative flex min-h-screen flex-col bg-[#FAF7F2] text-[#111111]">
        <Navbar />
        <main className="relative z-10 flex-1">{children}</main>
        <Footer />
        <FloatingBuddyPet />
      </body>
    </html>
  );
}
