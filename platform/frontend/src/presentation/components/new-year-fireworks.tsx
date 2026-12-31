"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./new-year-fireworks.module.css";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; hue: number; size: number };
type Rocket = { x: number; y: number; target: number; speed: number; hue: number; shape: "classic" | "flower" | "heart" | "leaf" | "year" };
type ShapeSpark = { x: number; y: number; dx: number; dy: number; age: number; life: number; hue: number; size: number };
const colours = [38, 45, 355, 325, 265, 205, 165];

/** A silent celebration that never intercepts page interactions. */
export function NewYearFireworks() {
  const path = usePathname();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (path.startsWith("/portal") || path.startsWith("/member-verification")) { setVisible(false); return; }
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Kampala", month: "numeric", day: "numeric" }).formatToParts(new Date());
    const month = Number(parts.find(part => part.type === "month")?.value);
    const day = Number(parts.find(part => part.type === "day")?.value);
    if (!((month === 12 && day >= 29) || (month === 1 && day <= 3))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("new-year-fireworks-dismissed") === "1") return;
    setVisible(true);
  }, [path]);

  useEffect(() => {
    if (!visible) return;
    const canvas = document.getElementById("new-year-fireworks") as HTMLCanvasElement | null;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let width = 0, height = 0, frame = 0, last = 0, nextLaunch = 0;
    let sparks: Spark[] = [];
    let shapes: ShapeSpark[] = [];
    let launches = 0;
    const rockets: Rocket[] = [];
    const leafImage = new window.Image();
    leafImage.src = "/images/firework-leaf-reference.jpg";
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const burst = (rocket: Rocket) => {
      if (rocket.shape === "year") {
        // Sample the year into individual embers; each one travels out from the explosion.
        const buffer = document.createElement("canvas");
        buffer.width = 300; buffer.height = 90;
        const paint = buffer.getContext("2d", { willReadFrequently: true });
        if (paint) {
          const now = new Date();
          const kampalaMonth = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Kampala", month: "numeric" }).format(now));
          const kampalaYear = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Kampala", year: "numeric" }).format(now));
          const year = kampalaYear + (kampalaMonth === 12 ? 1 : 0);
          paint.fillStyle = "white"; paint.textAlign = "center"; paint.textBaseline = "middle";
          paint.font = "bold 82px Arial, sans-serif";
          paint.fillText(String(year), 150, 45);
          const pixels = paint.getImageData(0, 0, 300, 90).data;
          const scale = Math.min(width * .78 / 300, 1.25);
          const centerX = width / 2;
          const centerY = Math.max(65, Math.min(height * .34, height - 100));
          for (let y = 0; y < 90; y += 5) for (let x = 0; x < 300; x += 5) {
            if (pixels[(y * 300 + x) * 4 + 3] > 160) shapes.push({ x: rocket.x, y: rocket.y, dx: centerX + (x - 150) * scale, dy: centerY + (y - 45) * scale, age: 0, life: 210, hue: 38 + Math.random() * 18, size: 1.1 + Math.random() });
          }
        }
      }
      if (rocket.shape === "leaf" && leafImage.complete && leafImage.naturalWidth) {
        // Sample the supplied leaf image so the sparks trace its actual silhouette.
        const buffer = document.createElement("canvas");
        buffer.width = 180; buffer.height = 190;
        const paint = buffer.getContext("2d", { willReadFrequently: true });
        if (paint) {
          paint.drawImage(leafImage, 0, 0, 180, 190);
          const pixels = paint.getImageData(0, 0, 180, 190).data;
          const scale = Math.min(width * .72 / 180, height * .65 / 190, 1.9);
          const cx = Math.max(90 * scale, Math.min(width - 90 * scale, rocket.x));
          const cy = Math.max(95 * scale, Math.min(height - 95 * scale, rocket.y));
          for (let y = 0; y < 190; y += 4) for (let x = 0; x < 180; x += 4) {
            const index = (y * 180 + x) * 4;
            const r = pixels[index], g = pixels[index + 1], b = pixels[index + 2];
            if (Math.max(r, g, b) < 145 && g >= r * .9 && g > b * 1.04) {
              shapes.push({ x: rocket.x, y: rocket.y, dx: cx + (x - 90) * scale, dy: cy + (y - 95) * scale, age: 0, life: 240, hue: 105 + Math.random() * 30, size: 1.3 + Math.random() * .9 });
            }
          }
        }
      }
      const count = rocket.shape === "leaf" ? 38 : rocket.shape === "flower" || rocket.shape === "heart" ? 130 : width < 600 ? 55 : 85;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * .12;
        // A five-petal rose curve gives the expanding sparks a flower silhouette.
        const speed = rocket.shape === "flower"
          ? .35 + 4.4 * Math.abs(Math.cos(2.5 * angle))
          : (1.1 + Math.random() * 3.8) * (i % 7 === 0 ? 1.3 : 1);
        const life = 45 + Math.random() * 42;
        const vx = rocket.shape === "heart" ? Math.pow(Math.sin(angle), 3) * 4 : Math.cos(angle) * speed;
        const vy = rocket.shape === "heart" ? -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) * .25 : Math.sin(angle) * speed;
        sparks.push({ x: rocket.x, y: rocket.y, vx, vy, life, max: life, hue: rocket.shape === "heart" ? 345 + Math.random() * 15 : rocket.hue + (Math.random() - .5) * 15, size: .7 + Math.random() * 1.4 });
      }
      if (sparks.length > 700) sparks = sparks.slice(-700);
    };
    const draw = (time: number) => {
      const dt = last ? Math.min((time - last) / 16.67, 2) : 1; last = time;
      ctx.clearRect(0, 0, width, height);
      if (time > nextLaunch) {
        const sequence = launches++ % 12;
        const shape = sequence === 1 ? "year" : sequence === 3 || sequence === 8 ? "leaf" : sequence === 5 ? "heart" : sequence % 3 === 0 ? "flower" : "classic";
        rockets.push({ x: shape === "year" ? width * .5 : width * (.1 + Math.random() * .8), y: height + 12, target: shape === "year" ? height * .34 : height * (.12 + Math.random() * .42), speed: 7 + Math.random() * 4, hue: colours[Math.floor(Math.random() * colours.length)], shape });
        nextLaunch = time + 420 + Math.random() * 470;
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.y -= r.speed * dt;
        ctx.strokeStyle = `hsla(${r.hue},100%,78%,.8)`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + 20); ctx.stroke();
        if (r.y <= r.target) { burst(r); rockets.splice(i, 1); }
      }
      sparks = sparks.filter(p => p.life > 0);
      for (const p of sparks) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .045 * dt; p.vx *= Math.pow(.985, dt); p.life -= dt;
        const alpha = Math.min(1, p.life / p.max * 1.7);
        ctx.strokeStyle = `hsla(${p.hue},100%,${65 + alpha * 20}%,${alpha})`;
        ctx.lineWidth = p.size; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.stroke();
      }
      shapes = shapes.filter(p => p.age < p.life);
      for (const p of shapes) {
        p.age += dt;
        const progress = Math.min(1, p.age / 42);
        const ease = 1 - Math.pow(1 - progress, 3);
        const x = p.x + (p.dx - p.x) * ease;
        const y = p.y + (p.dy - p.y) * ease;
        const fade = Math.min(1, (p.life - p.age) / 35);
        const shimmer = .65 + .35 * Math.sin(p.age * .19 + p.dx);
        ctx.fillStyle = `hsla(${p.hue},100%,${p.hue >= 95 && p.hue <= 150 ? 40 + shimmer * 15 : 75 + shimmer * 20}%,${fade * shimmer})`;
        ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      frame = requestAnimationFrame(draw);
    };
    resize(); window.addEventListener("resize", resize); frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, [visible, path]);

  if (!visible) return null;
  return <div className={styles.overlay}><canvas id="new-year-fireworks" className={styles.canvas} aria-hidden="true" /><button className={styles.dismiss} type="button" onClick={() => { sessionStorage.setItem("new-year-fireworks-dismissed", "1"); setVisible(false); }}>Skip fireworks</button></div>;
}

