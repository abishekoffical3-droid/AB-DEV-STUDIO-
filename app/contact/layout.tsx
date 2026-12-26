import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Contact AB DEV STUDIO","Contact AB DEV STUDIO in Nepal about software projects, applications, partnerships and technical collaboration.","/contact");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
