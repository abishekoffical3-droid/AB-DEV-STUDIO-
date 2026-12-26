import type {MetadataRoute} from "next";
export default function sitemap():MetadataRoute.Sitemap{
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 if(!base)return [];
 const routes=["/","/about","/services","/products","/products/priya-ai","/products/nexora","/products/app-store","/projects","/team","/careers","/blog","/docs","/faq","/contact","/releases","/privacy","/terms"];
 return routes.map(path=>{
  const changeFrequency:MetadataRoute.Sitemap[number]["changeFrequency"]=path==="/ "?"weekly":path==="/ "?"weekly":path==="/"?"weekly":"monthly";
  return {url:new URL(path,base).toString(),lastModified:new Date(),changeFrequency,priority:path==="/"?1:0.6};
 });
}
