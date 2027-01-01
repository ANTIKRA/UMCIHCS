"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/config/site";
import { Brand } from "./brand";
import { Arrow } from "../ui/arrow";
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function close(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  if (path.startsWith("/portal")) return null;
  return <>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <div className="utility-bar"><div className="container utility-inner"><a href="mailto:info@umcihcs.or.ug"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>info@umcihcs.or.ug</a><span className="utility-phones"><a href="tel:+256775616709"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 3H4c-1 0-1 2-1 3 0 8 7 15 15 15 1 0 3 0 3-1v-3l-5-3-2 2c-3-1-5-3-6-6l2-2z"/></svg>+256 775 616709</a> / <a href="tel:+256752039673">+256 752 039673</a></span></div></div>
    <header className="site-header"><div className="container header-inner"><Brand animated />
      <button ref={toggle} className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">{open?<path d="m6 6 12 12M18 6 6 18"/>:<path d="M3 6h18M3 12h18M3 18h18"/>}</svg></button>
      <nav id="primary-navigation" aria-label="Main navigation" className={open ? "navigation is-open" : "navigation"}>
        {navigation.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={path.startsWith(item.href) ? "page" : undefined}>{item.label}</Link>)}
        <Link className="nav-join" href="/membership" onClick={() => setOpen(false)}>Join the cooperative <Arrow diagonal /></Link>
      </nav>
    </div></header>
  </>;
}
