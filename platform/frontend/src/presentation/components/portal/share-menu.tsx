"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./share-register.module.css";

export function ShareMenu({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!position) return;
    function dismiss(event: MouseEvent) { if (!button.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) setPosition(null); }
    function key(event: KeyboardEvent) { if (event.key === "Escape") { setPosition(null); button.current?.focus(); } }
    function reposition() { setPosition(null); }
    document.addEventListener("mousedown", dismiss); document.addEventListener("keydown", key); window.addEventListener("resize", reposition); window.addEventListener("scroll", reposition, true);
    return () => { document.removeEventListener("mousedown", dismiss); document.removeEventListener("keydown", key); window.removeEventListener("resize", reposition); window.removeEventListener("scroll", reposition, true); };
  }, [position]);
  function toggle() {
    if (position) { setPosition(null); return; }
    const rect = button.current!.getBoundingClientRect();
    setPosition({ top: Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - 160)), left: Math.max(8, Math.min(rect.right - 176, window.innerWidth - 184)) });
  }
  return <><button ref={button} type="button" className={styles.menuTrigger} aria-label={label} aria-expanded={!!position} aria-haspopup="menu" onClick={toggle}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg></button>{position && createPortal(<div ref={menu} className={styles.menu} role="menu" style={{ top: position.top, left: position.left }}>{children(() => setPosition(null))}</div>, document.body)}</>;
}
