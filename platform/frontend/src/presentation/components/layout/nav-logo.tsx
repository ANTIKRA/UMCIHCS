"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./nav-logo.module.css";

export function NavLogo() {
  const [showAnimation, setShowAnimation] = useState(false);
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let animation: { destroy: () => void } | undefined;
    const start = () => {
      const lottie = (window as typeof window & { lottie?: { loadAnimation: (options: object) => { destroy: () => void; addEventListener: (event: string, callback: () => void) => void } } }).lottie;
      if (!lottie) return;
      if (disposed || !container.current) return;
      const player = lottie.loadAnimation({ container: container.current, renderer: "canvas", loop: true, autoplay: true, path: "/animations/new-year-disco.json" });
      animation = player;
      player.addEventListener("DOMLoaded", () => { if (!disposed) setReady(true); });
    };
    const script = document.createElement("script");
    script.src = "/vendor/lottie.min.js";
    script.addEventListener("load", start, { once: true });
    document.head.appendChild(script);
    const timer = window.setInterval(() => setShowAnimation(value => !value), 5000);
    return () => { disposed = true; clearInterval(timer); animation?.destroy(); };
  }, []);
  const active = showAnimation && ready;
  return <span className={`${styles.frame} ${active ? styles.active : ""}`}>
    <Image className={styles.logo} src="/images/umcihcs-logo-final.png" alt="" width={80} height={80} sizes="72px" loading="eager" />
    <span ref={container} className={styles.animation} aria-hidden="true" />
  </span>;
}
