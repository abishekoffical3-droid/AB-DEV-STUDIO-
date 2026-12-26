import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Product Documentation","Browse documentation, product guides and technical resources from AB DEV STUDIO.","/docs");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
