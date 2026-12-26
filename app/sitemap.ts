import type {MetadataRoute} from "next";
export default function sitemap():MetadataRoute.Sitemap{
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 if(!base)return [];
 const routes=[
  "/", "/about", "/services", "/products", "/products/priya-ai",
  "/products/nexora", "/products/app-store", "/projects", "/team",
  "/careers", "/blog", "/docs", "/faq", "/contact", "/releases",
  "/privacy", "/terms"
 ];
 return routes.map(path=>({url:new URL(path,base).toString(),lastModified:new Date(),changeFrequency:path==="/"?"weekly" as const:"monthly" as const,priority:path==="/" ? 1 : path.startsWith("/products") ? 0.8 : 0.6}));
}
