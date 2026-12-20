import "server-only";
import { headers } from "next/headers";

export async function backendGet<T>(path: string): Promise<T> {
  const base = process.env.BACKEND_URL?.replace(/\/$/, "");
  if (!base) throw new Error("The backend is not configured.");
  const url = new URL(base);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "::1"].includes(url.hostname))) throw new Error("The backend URL must use HTTPS.");
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${base}${path}`, { headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Backend request failed (${response.status}).`);
  return response.json() as Promise<T>;
}
