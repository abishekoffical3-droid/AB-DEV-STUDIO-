import type { Metadata } from "next";
import "./globals.css";
import "./inner.css";
import "./auth.css";
import {siteDescription,siteName} from "@/lib/seo";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL;
export const metadata: Metadata = {
 metadataBase:siteUrl?new URL(siteUrl):undefined,
 title:{default:"AB DEV STUDIO | Software, Products & Technology",template:"%s | AB DEV STUDIO"},
 description:siteDescription,
 applicationName:siteName,
 category:"technology",
 openGraph:{title:siteName,description:siteDescription,type:"website",siteName},
 twitter:{card:"summary_large_image",title:siteName,description:siteDescription},
 robots:{index:true,follow:true,googleBot:{index:true,follow:true,"max-image-preview":"large","max-snippet":-1,"max-video-preview":-1}}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
