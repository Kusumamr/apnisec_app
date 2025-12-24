import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://apnisec.com'),
  title: {
    default: "ApniSec - Professional Cybersecurity Services | Cloud Security, VAPT & Red Team",
    template: "%s | ApniSec - Cybersecurity Services"
  },
  description: "Leading cybersecurity company providing cloud security, VAPT testing, penetration testing, and red team assessments. Protect your business with expert cybersecurity solutions. Get started today!",
  keywords: [
    "cybersecurity",
    "cloud security",
    "VAPT",
    "penetration testing",
    "vulnerability assessment",
    "red team assessment",
    "security consulting",
    "cyber security services",
    "information security",
    "network security",
    "web application security",
    "AWS security",
    "Azure security",
    "GCP security",
    "compliance",
    "SOC 2",
    "ISO 27001",
    "security audit"
  ],
  authors: [{ name: "ApniSec Team", url: "https://apnisec.com" }],
  creator: "ApniSec",
  publisher: "ApniSec",
  category: "Cybersecurity",
  classification: "Business",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://apnisec.com",
    siteName: "ApniSec",
    title: "ApniSec - Professional Cybersecurity Services",
    description: "Leading cybersecurity company providing cloud security, VAPT testing, and red team assessments. Protect your business with expert cybersecurity solutions.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ApniSec - Professional Cybersecurity Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: "@apnisec",
    creator: "@apnisec",
    title: "ApniSec - Professional Cybersecurity Services",
    description: "Leading cybersecurity company providing cloud security, VAPT testing, and red team assessments.",
    images: ["/twitter-image.jpg"],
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

  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code",
  },

  alternates: {
    canonical: "https://apnisec.com",
    languages: {
      'en-US': 'https://apnisec.com',
    },
  },

  other: {
    'msapplication-TileColor': '#2563eb',
    'theme-color': '#2563eb',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <head>
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Favicon and app icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* Additional meta tags */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

        {/* Structured data for organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "ApniSec",
              "url": "https://apnisec.com",
              "logo": "https://apnisec.com/logo.png",
              "description": "Leading cybersecurity company providing cloud security, VAPT testing, and red team assessments.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "123 Security Street",
                "addressLocality": "Cyber City",
                "addressCountry": "US"
              },
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+1-555-123-4567",
                "contactType": "customer service",
                "email": "info@apnisec.com"
              },
              "sameAs": [
                "https://twitter.com/apnisec",
                "https://linkedin.com/company/apnisec"
              ],
              "foundingDate": "2024",
              "numberOfEmployees": "10-50",
              "industry": "Cybersecurity"
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
