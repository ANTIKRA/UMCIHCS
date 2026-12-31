import { NavLogo } from "./nav-logo";
import Image from "next/image";
import Link from "next/link";
export function Brand({ light = false, animated = false }: { light?: boolean; animated?: boolean }) {
  return <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Uganda Medical Cannabis and Industrial Hemp Cooperative Society home">{animated ? <NavLogo /> : <Image src="/images/umcihcs-logo-final.png" alt="" width={80} height={80} sizes={light ? "60px" : "72px"} loading={light ? "lazy" : "eager"} />}<span><strong>UGANDA MEDICAL CANNABIS &amp;<br />INDUSTRIAL HEMP<br />COOPERATIVE SOCIETY</strong></span></Link>;
}
