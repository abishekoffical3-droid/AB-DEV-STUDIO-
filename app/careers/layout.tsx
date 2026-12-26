import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Careers & Collaboration","Discover opportunities to collaborate, contribute and grow with AB DEV STUDIO.","/careers");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
