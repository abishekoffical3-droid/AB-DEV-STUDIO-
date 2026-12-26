import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "AB DEV STUDIO — Building Beyond Limits", description: "Independent technology company building software, intelligent products and digital experiences.", metadataBase: new URL("https://abdevstudio.com"), openGraph: { title: "AB DEV STUDIO", description: "We build what moves the future.", type: "website" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
