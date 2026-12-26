import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Privacy Policy","Read the AB DEV STUDIO privacy policy and learn how website and account information is handled.","/privacy");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
