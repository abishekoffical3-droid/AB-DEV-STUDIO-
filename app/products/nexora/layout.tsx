import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("NEXORA – Digital Software Platform","Discover NEXORA, a developing software platform from AB DEV STUDIO focused on connected digital workflows and productivity.","/products/nexora");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
