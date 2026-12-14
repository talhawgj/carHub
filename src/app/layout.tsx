import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";
import { AuthProvider } from "@/lib/authContext";
import QueryProvider from "@/components/QueryProvider";
import AppShell from "@/components/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { BrandProvider } from "@/components/BrandMark";
import { getSiteSettings } from "@/lib/site-settings";
import { buildThemeCss, getTheme } from "@/lib/theme";
import "./globals.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { faviconUrl } = await getSiteSettings();
  return {
    title: "CarMandi | Transparent Car Auctions & Verified Marketplace",
    description: "Pakistan's trusted digital car auction and marketplace. Live 14-day transparent bidding, Autofy 200+ point verified inspections, and direct classifieds.",
    icons: { icon: faviconUrl || "/favicon.svg" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { themeId } = await getSiteSettings();
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: getTheme(themeId).bg,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();
  const themeCss = buildThemeCss(settings.themeId, settings.accentColor);

  return (
    <html lang="en" className={`h-full scroll-smooth ${hanken.variable} ${bricolage.variable}`}>
      <head>
        <style id="site-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body className="min-h-full flex flex-col antialiased selection:bg-[var(--mint)] selection:text-[#06231c]">
        <QueryProvider>
          <AuthProvider>
            <BrandProvider logoUrl={settings.logoUrl}>
              <ToastProvider>
                <AppShell>{children}</AppShell>
              </ToastProvider>
            </BrandProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
