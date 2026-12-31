import type { Metadata } from "next";
import "./globals.css";
import "./inner.css";
import "./auth.css";
import {siteDescription,siteName} from "@/lib/seo";

const siteUrl = "https://ab-dev-studio.vercel.app";
const brandLogo = new URL("/icon.svg", siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AB DEV STUDIO | Software, Products & Technology",
    template: "%s | AB DEV STUDIO",
  },
  description: siteDescription,
  applicationName: siteName,
  category: "technology",
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    type: "website",
    siteName,
    url: siteUrl,
    images: [{ url: brandLogo, width: 512, height: 512, alt: "AB DEV STUDIO logo" }],
  },
  twitter: {
    card: "summary",
    title: siteName,
    description: siteDescription,
    images: [brandLogo],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "/#organization",
      name: "AB DEV STUDIO",
      url: siteUrl,
      logo: { "@type": "ImageObject", url: brandLogo, width: 512, height: 512 },
      sameAs: [
        "https://github.com/abishekoffical3-droid",
        "https://www.youtube.com/@ABISHEK1-M",
        "https://www.tiktok.com/@abishekbhusal15"
      ],
      founder: { "@id": siteUrl + "/#founder" }
    },
    {
      "@type": "Person",
      "@id": siteUrl + "/#founder",
      name: "KARAN BAHADUR BHUSAL DARJI",
      alternateName: "ABISHEK OFFICAL",
      url: siteUrl,
      sameAs: [
        "https://github.com/abishekoffical3-droid",
        "https://www.youtube.com/@ABISHEK1-M",
        "https://www.tiktok.com/@abishekbhusal15"
      ],
      worksFor: { "@id": siteUrl + "/#organization" }
    }
  ]
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
