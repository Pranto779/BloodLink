import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/navbar";
import { ThemeProvider } from "./components/theme-provider";
import { ThemeToaster } from "./components/theme-toaster";
import Footer from "./components/footer";
import { AIWidget } from "@/components/ai/AIWidget";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BloodLink",
  description: "Give Blood. Save Lives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>

          {children}

          <Suspense fallback={null}>
            <AIWidget />
          </Suspense>
          <ThemeToaster />
          <Suspense fallback={null}>
            <Footer/>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}