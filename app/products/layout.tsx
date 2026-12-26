import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Products by AB DEV STUDIO","Explore PRIYA AI, NEXORA and AB DEV APP STORE, the product ecosystem being developed by AB DEV STUDIO.","/products");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
