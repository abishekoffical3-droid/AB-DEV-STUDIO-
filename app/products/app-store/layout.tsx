import type {Metadata} from "next";
import {pageMetadata} from "@/lib/seo";
export const metadata:Metadata=pageMetadata("AB DEV APP STORE – Digital Marketplace","Explore AB DEV APP STORE, a planned digital marketplace for discovering software and official product releases.","/products/app-store");
export default function RouteLayout({children}:{children:React.ReactNode}){return children;}
