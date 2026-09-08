import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),

  title: {
    default: "Syncly — One Song. Same Moment.",
    template: "%s — Syncly",
  },

  description:
    "Syncly is a shared listening space where people anywhere can listen to the same song together, at the same moment.",

  applicationName: "Syncly",

  keywords: [
    "Syncly",
    "music sync",
    "shared listening",
    "listen together",
    "music rooms",
    "synchronized music",
    "listen with friends",
    "listen together online",
  ],

  authors: [
    {
      name: "Syncly",
    },
  ],

  creator: "Syncly",

  publisher: "Syncly",

  category: "music",

  referrer: "strict-origin-when-cross-origin",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  alternates: {
    canonical: "/",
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

  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Syncly",
    title: "Syncly — One Song. Same Moment.",
    description:
      "Listen together, wherever you are. Create a room, invite your people, and experience the same song at the same moment.",
    url: "/",
  },

  twitter: {
    card: "summary_large_image",
    title: "Syncly — One Song. Same Moment.",
    description:
      "A shared listening space for people who want to experience the same song together.",
  },

  icons: {
    icon: [
      {
        url: "/favicon.ico",
      },
    ],
  },

  manifest: "/manifest.webmanifest",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#050505] font-sans text-white antialiased">
        {children}
      </body>
    </html>
  );
}