import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("Team & Collaboration","Meet the people and collaborators contributing to AB DEV STUDIO and its software projects.","/team");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
