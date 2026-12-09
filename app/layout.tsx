import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import SideBar from "./components/sidebar";
import AuthGuard from "./components/auth-guard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Meeting Room Booking Manager",
  description: "Manage meeting rooms and bookings",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex">
        <AuthGuard>
          <SideBar />
          <main className="flex-1 min-w-0 overflow-auto">{children}</main>
        </AuthGuard>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
