import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("About AB DEV STUDIO","Learn about AB DEV STUDIO, an independent technology company from Nepal, its mission, leadership and approach to software engineering.","/about");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
