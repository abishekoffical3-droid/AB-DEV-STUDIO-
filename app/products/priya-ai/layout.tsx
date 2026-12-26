import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("PRIYA AI – Hands-Free Voice Assistant","Discover PRIYA AI, AB DEV STUDIO's flagship hands-free Android assistant concept built around voice-first interaction and supported device actions.","/products/priya-ai");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
