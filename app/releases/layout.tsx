import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Official Product Releases","Find official software versions, release notes and product download information from AB DEV STUDIO.","/releases");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
