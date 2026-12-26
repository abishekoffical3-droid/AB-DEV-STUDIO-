import type {Metadata} from "next";

const siteName="AB DEV STUDIO";
const siteDescription="AB DEV STUDIO is an independent technology company from Nepal building software products, websites, mobile applications, intelligent systems and digital platforms.";
const baseUrl=process.env.NEXT_PUBLIC_SITE_URL;

export function pageMetadata(title:string,description:string,path:string):Metadata{
 const canonical=baseUrl?new URL(path,baseUrl):undefined;
 return {
  title,
  description,
  ...(canonical?{alternates:{canonical:canonical.toString()}}:{}),
  openGraph:{title:`${title} | ${siteName}`,description,type:"website",siteName,url:canonical?.toString()},
  twitter:{card:"summary_large_image",title:`${title} | ${siteName}`,description},
  robots:{index:true,follow:true}
 };
}
export {siteDescription,siteName};
