import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Projects & Engineering Work","Explore software projects, product development and engineering initiatives from AB DEV STUDIO.","/projects");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
