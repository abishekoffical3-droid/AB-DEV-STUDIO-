import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Technology Journal","Read product news, engineering updates and technology articles from AB DEV STUDIO.","/blog");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
