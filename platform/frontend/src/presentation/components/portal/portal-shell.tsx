"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { PortalActor } from "@/modules/identity/application/permissions";
import { hasPermission, roleLabel } from "@/modules/identity/application/permissions";
import { authClient } from "@/modules/identity/infrastructure/auth-client";
import { financeSections } from "@/modules/finance/sections";

const links = [
  { href: "/portal/dashboard", label: "Dashboard", icon: "grid" },
  { href: "/portal/membership/applications", label: "Applications", icon: "file" },
  { href: "/portal/membership/members", label: "Membership", icon: "people" },
  { href: "/portal/membership/register", label: "Register member", icon: "plus" },
  { href: "/portal/resources", label: "Website Management", icon: "file" },
  { href: "/portal/enquiries", label: "Inquiries", icon: "file" },
  { href: "/portal/settings", label: "Settings", icon: "settings" },
  { href: "/portal/administrators", label: "User Management", icon: "people" },
] as const;

function PortalIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    file: <><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v5h5M9 12h6M9 16h6"/></>,
    people: <><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.4-4 2.4-6 6-6s5.6 2 6 6M15 15c3 0 5 1.5 5.5 4.5"/></>,
    plus: <><circle cx="10" cy="8" r="3"/><path d="M4 20c.4-4 2.4-6 6-6M18 13v8M14 17h8"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h3"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9Z"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    shield: <><path d="M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1z"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24">{paths[name]}</svg>;
}

export function PortalShell({ actor, children }: { actor: PortalActor; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search,setSearch]=useState("");
  const [inquiryCount,setInquiryCount]=useState<number|null>(null);
  const canSeeInquiries=hasPermission(actor,"members:create");
  useEffect(()=>{if(!canSeeInquiries)return;let active=true;async function refresh(){try{const response=await fetch('/api/portal/enquiries/count',{cache:'no-store'});if(response.ok){const data=await response.json();if(active)setInquiryCount(data.count)}}catch{ /* Keep the previous count until the next refresh. */ }}void refresh();const timer=setInterval(refresh,30000);return ()=>{active=false;clearInterval(timer)}},[canSeeInquiries,path]);
  const roles=(actor.roles?.length?actor.roles:[actor.role]).map(roleLabel);
  const initials=actor.name.split(/\s+/).map(word=>word[0]).join("").slice(0,2).toUpperCase();
  const newApplication=path.endsWith("/membership/applications/new");
  const applicationDetail=path.includes("/membership/applications/")&&!newApplication;
  const pageTitle=path==="/portal/dashboard"?"Dashboard":newApplication?"New Application":applicationDetail?"Application Details":path.includes("/shares")?"Share Management":path.includes("/finance")?"Finance":path.includes("/website-content")?"Page Content":path.includes("/correspondence")?"Correspondence":path.includes("/membership/members")?"Membership":path.includes("/membership/register")?"Register Member":path.includes("/security")?"Account security":path.includes("/settings")?"Settings":path.includes("/resources")?"Resources":path.includes("/enquiries")?"Inquiries":path.includes("/administrators")?"Administrators":"Membership Applications";
  const pageSubtitle=path==="/portal/dashboard"?"A concise view of membership activity.":applicationDetail?"Membership Applications  /  Application Details":path.includes("/membership/members")?"View and manage the cooperative membership register":path.includes("/membership/register")?"Create a direct membership record":path.includes("/settings")?"Portal configuration and account security.":path.includes("/resources")?"Manage website documents.":path.includes("/enquiries")?"Review website inquiries.":path.includes("/administrators")?"Manage administrator access.":"Review, process and manage membership applications for UMCIHCS.";
  async function signOut() { try { await authClient.signOut(); router.replace("/portal/login"); router.refresh(); } catch { window.alert("Sign out failed. Please try again."); } }
  function globalSearch(event:FormEvent){event.preventDefault();const value=search.trim();router.push(`/portal/membership/applications${value?`?q=${encodeURIComponent(value)}`:""}`);}
  function navLink(href:string,label:string,icon:string){return <Link href={href} onClick={()=>setOpen(false)} aria-current={path.startsWith(href)?"page":undefined}><PortalIcon name={icon}/><span>{label}</span></Link>;}
  const [compact, setCompact] = useState(false);
  const section = path.includes("/finance") || path.includes("/shares") ? "finance" : path.includes("/resources") || path.includes("/news-events") || path.includes("/enquiries") ? "communications" : path.includes("/settings") || path.includes("/administrators") || path.includes("/security") ? "administration" : "cooperative";
  function jumpTo(id: string) {
    setCompact(false);
    requestAnimationFrame(() => document.getElementById(`portal-group-${id}`)?.scrollIntoView({block:"nearest"}));
  }
  return <div className={`portal-root portal-editorial${compact ? " is-compact" : ""}`}>
    <aside className={open ? "portal-sidebar is-open" : "portal-sidebar"}>
      <div className="portal-icon-rail" aria-label="Navigation shortcuts">
        <Link href="/portal/dashboard" className="portal-rail-brand" aria-label="Dashboard"><Image src="/images/umcihcs-logo-final.png" alt="" width={40} height={40}/></Link>
        <div className="portal-rail-group">
          <button type="button" title="Cooperative" aria-label="Cooperative navigation" className={section==="cooperative"?"is-selected":""} onClick={()=>jumpTo("cooperative")}><PortalIcon name="grid"/></button>
          {(hasPermission(actor,"finance:manage")||hasPermission(actor,"shares:view"))&&<button type="button" title="Finance and shares" aria-label="Finance and shares navigation" className={section==="finance"?"is-selected":""} onClick={()=>jumpTo("finance")}><PortalIcon name="wallet"/></button>}
          {(hasPermission(actor,"resources:manage")||canSeeInquiries)&&<button type="button" title="Communications" aria-label="Communications navigation" className={section==="communications"?"is-selected":""} onClick={()=>jumpTo("communications")}><PortalIcon name="globe"/></button>}
          {(hasPermission(actor,"users:manage")||hasPermission(actor,"settings:view"))&&<button type="button" title="Administration" aria-label="Administration navigation" className={section==="administration"?"is-selected":""} onClick={()=>jumpTo("administration")}><PortalIcon name="settings"/></button>}
        </div>
        <Link className="portal-rail-account" href="/portal/security" title="My account" aria-label="My account"><PortalIcon name="people"/></Link>
      </div>
      <div className="portal-navigation-panel">
      <div className="portal-brand"><Image src="/images/umcihcs-logo-final.png" alt="" width={76} height={76}/><span><strong>UMCIHCS</strong><small>ADMINISTRATION</small></span></div>
      <nav aria-label="Portal navigation">
        <p className="portal-nav-label" id="portal-group-cooperative">Cooperative</p>
        {navLink(links[0].href,links[0].label,'grid')}
        {hasPermission(actor,"applications:view")&&navLink(links[1].href,links[1].label,'file')}
        {hasPermission(actor,"applications:view")&&navLink(links[2].href,links[2].label,'people')}
        <div id="portal-group-finance"/>{hasPermission(actor,"shares:view")&&navLink('/portal/shares','Share Management','layers')}
        {hasPermission(actor,"finance:manage")&&<details className="portal-finance-nav" open={path.startsWith("/portal/finance")||undefined}><summary><PortalIcon name="wallet"/><span>Finance</span></summary><div>{financeSections.map(section=>{const href=`/portal/finance${section.slug?`/${section.slug}`:""}`;return <Link key={section.label} href={href} onClick={()=>setOpen(false)} aria-current={path===href?"page":undefined}>{section.label}</Link>})}</div></details>}
        {(hasPermission(actor,"resources:manage")||hasPermission(actor,"members:create"))&&<p className="portal-nav-label" id="portal-group-communications">Communications</p>}
        {canSeeInquiries&&<Link href="/portal/enquiries" onClick={()=>setOpen(false)} aria-current={path.startsWith('/portal/enquiries')?'page':undefined}><PortalIcon name="mail"/><span>Inquiries</span>{inquiryCount!==null&&inquiryCount>0&&<b className="portal-nav-count">{inquiryCount}</b>}</Link>}
        {hasPermission(actor,"resources:manage")&&<details className="portal-finance-nav" open={path.startsWith('/portal/resources')||path.startsWith('/portal/news-events')||undefined}><summary><PortalIcon name="globe"/><span>Web Management</span></summary><div><Link href="/portal/resources" onClick={()=>setOpen(false)} aria-current={path==='/portal/resources'?'page':undefined}>Resources</Link><Link href="/portal/news-events" onClick={()=>setOpen(false)} aria-current={path==='/portal/news-events'?'page':undefined}>News &amp; Events</Link><Link href="/portal/articles" onClick={()=>setOpen(false)}>Articles &amp; Insights</Link><Link href="/portal/article-authors" onClick={()=>setOpen(false)}>Authors &amp; Contributors</Link><Link href="/portal/newsletter" onClick={()=>setOpen(false)}>Newsletter</Link><Link href="/portal/comments" onClick={()=>setOpen(false)}>Comments</Link></div></details>}
        <p className="portal-nav-label" id="portal-group-administration">Administration</p>
        {hasPermission(actor,"users:manage")&&navLink(links[7].href,links[7].label,'shield')}
        {hasPermission(actor,"settings:view")&&navLink(links[6].href,links[6].label,'settings')}
      </nav>
      <div className="portal-sidebar-account"><div className="portal-account-monogram">{initials}</div><div className="portal-account-details"><strong>{actor.name}</strong>{roles.length===1?<small>{roles[0]}</small>:<details className="portal-account-roles"><summary>{roles.length} assigned roles</summary><ul>{roles.map(role=><li key={role}>{role}</li>)}</ul></details>}<div className="portal-account-actions"><Link href="/portal/security" onClick={()=>setOpen(false)}>My account</Link><button type="button" onClick={signOut}>Log out</button></div></div></div>
      </div>
    </aside>
    <div className="portal-workspace">
      <header className="portal-topbar">
        <button className="portal-menu" type="button" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>☰</button>
        <button className="portal-desktop-toggle" type="button" onClick={()=>setCompact(!compact)} aria-label={compact?"Expand sidebar":"Collapse sidebar"} aria-expanded={!compact}><PortalIcon name="menu"/></button>
        <div className="portal-top-title"><h1>{pageTitle}</h1><p>{pageSubtitle}</p></div>
        <div className="portal-topbar-spacer"/>
        {hasPermission(actor,"applications:view")&&<form className="portal-global-search" onSubmit={globalSearch}><span><PortalIcon name="search"/></span><input aria-label="Search applications" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search applications…"/></form>}
        <details className="portal-account-menu"><summary aria-label={`Account menu for ${actor.name}`}><span className="portal-account-avatar">{initials}</span><span className="portal-account-menu-heading"><strong>{actor.name}</strong><small>{roles.length===1?roles[0]:`${roles.length} assigned roles`}</small></span><span aria-hidden="true">⌄</span></summary><div className="portal-account-menu-panel"><strong>{actor.name}</strong><span>Assigned roles</span><ul>{roles.map(role=><li key={role}>{role}</li>)}</ul><Link href="/portal/security">My account</Link><button type="button" onClick={signOut}>Log out</button></div></details>
      </header>
      <main className="portal-main" id="portal-main">{children}</main>
    </div>
    {open&&<button className="portal-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
  </div>;
}
