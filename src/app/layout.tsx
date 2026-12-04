import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import {QueryProvider} from "@/components/providers/query-provider"
import {Toaster} from "sonner"
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "InterviewIQ",
    template: "%s | InterviewIQ",
  },
  description:
    "Prepare for technical interviews with personalized practice and performance insights.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
  <QueryProvider>{children}
    <Toaster position="top-right" richColors closeButton/>
  </QueryProvider>
</body>
    </html>
  );
}
