import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Frequently Asked Questions","Find answers about AB DEV STUDIO, its products, services, development status and collaboration process.","/faq");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
