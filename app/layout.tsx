import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FitRank — Where Do You Stack Up?",
  description: "Find out how your fitness PRs rank against the general population by age and gender.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0d0d14]">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
