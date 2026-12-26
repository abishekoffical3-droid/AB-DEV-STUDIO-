import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Software & Technology Services","Explore website development, mobile applications, backend engineering, APIs, intelligent systems and digital platform services from AB DEV STUDIO.","/services");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
