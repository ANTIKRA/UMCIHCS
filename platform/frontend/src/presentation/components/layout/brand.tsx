import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
export function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="UMCIHCS home"><Image src="/images/umcihcs-badge.jpg" alt="" width={80} height={80} sizes={light ? "60px" : "72px"} loading={light ? "lazy" : "eager"} /><span><strong>{site.name}</strong><small>Uganda Medical Cannabis &amp;<br />Industrial Hemp Cooperative Society</small></span></Link>;
}
