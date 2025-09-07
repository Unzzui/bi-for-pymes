import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "DataQuality BI - Data Quality Dashboard & Analytics",
    template: "%s | DataQuality BI"
  },
  description: "Comprehensive data quality monitoring, analytics, and reporting platform for modern businesses. Track data quality metrics, generate insights, and ensure data reliability across your organization.",
  keywords: ["data quality", "analytics", "dashboard", "business intelligence", "data monitoring", "reporting"],
  authors: [{ name: "DataQuality BI Team" }],
  creator: "DataQuality BI",
  publisher: "DataQuality BI",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://dataqualitybi.com'),
  openGraph: {
    type: "website",
    siteName: "DataQuality BI",
    title: "DataQuality BI - Data Quality Dashboard & Analytics",
    description: "Comprehensive data quality monitoring and analytics platform for modern businesses.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DataQuality BI Platform"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "DataQuality BI - Data Quality Dashboard & Analytics",
    description: "Comprehensive data quality monitoring and analytics platform for modern businesses.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
          {children}
      </body>
    </html>
  );
}
