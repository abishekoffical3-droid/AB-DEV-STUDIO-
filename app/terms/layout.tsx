import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Terms & Conditions","Read the terms and conditions governing the use of AB DEV STUDIO websites, products and digital services.","/terms");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
