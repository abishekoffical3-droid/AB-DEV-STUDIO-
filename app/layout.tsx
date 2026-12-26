import type { Metadata } from "next";
import "./globals.css";
import "./inner.css";
import "./auth.css";
export const metadata: Metadata = { title: { default: "AB DEV STUDIO — Building Beyond Limits", template: "%s | AB DEV STUDIO" }, description: "Independent technology company building software, intelligent products and digital experiences.", openGraph: { title: "AB DEV STUDIO", description: "We build what moves the future.", type: "website" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
