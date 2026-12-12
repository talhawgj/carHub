import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { AuthProvider } from "@/lib/authContext";
import QueryProvider from "@/components/QueryProvider";
import AppShell from "@/components/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

export const metadata: Metadata = {
  title: "CarMandi | Transparent Car Auctions & Verified Marketplace",
  description: "Pakistan's trusted digital car auction and marketplace. Live 14-day transparent bidding, Autofy 200+ point verified inspections, and direct classifieds.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`h-full scroll-smooth ${inter.variable} ${sora.variable}`}>
      <body className="min-h-full flex flex-col text-slate-900 antialiased selection:bg-orange-500 selection:text-white">
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              <AppShell>{children}</AppShell>
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
