import type { Metadata } from "next";
import { site } from "@/config/site";
import { Header } from "@/presentation/components/layout/header";
import { Footer } from "@/presentation/components/layout/footer";
import { NewYearFireworks } from "@/presentation/components/new-year-fireworks";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://umcihcs.antikra.com"),
  title: { default: site.headline, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: "/images/umcihcs-logo-final.png" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><NewYearFireworks /><Header /><main id="main-content">{children}</main><Footer /></body></html>;
}
