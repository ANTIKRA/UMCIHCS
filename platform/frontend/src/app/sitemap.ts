import type { MetadataRoute } from "next";
import { focusAreas } from "@/content/focus-areas";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,"");if(!base)return [];return ["","/about","/leadership","/gallery","/focus-areas","/membership","/membership/apply","/resources","/articles","/news-events","/contact","/privacy","/terms-and-conditions",...focusAreas.map(a=>`/focus-areas/${a.slug}`)].map(path=>({url:`${base}${path}`}));}
