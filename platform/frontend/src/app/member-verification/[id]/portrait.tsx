"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./verification.module.css";

export function VerificationPortrait({ id, name }: { id: string; name: string }) {
  const [unavailable, setUnavailable] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) setUnavailable(true);
  }, []);
  return <div className={styles.portrait}>{unavailable ? <span>Photo unavailable</span> : <img ref={image} src={`/api/public/member-verification/${encodeURIComponent(id)}/photo`} alt={`Portrait of ${name}`} onError={() => setUnavailable(true)} />}</div>;
}
