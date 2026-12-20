import type { Metadata } from "next";
import { site } from "@/config/site";
import { HomePage } from "@/presentation/components/home/home-page";
export const metadata: Metadata = {
  title: { absolute: site.headline },
  description: site.description,
  openGraph: { title: site.headline, description: site.description, type: "website", images: [{ url: "/images/umcihcs-badge.jpg", alt: "UMCIHCS logo" }] },
  twitter: { card: "summary", title: site.headline, description: site.description, images: ["/images/umcihcs-badge.jpg"] },
};
export default function Page() { return <HomePage />; }
