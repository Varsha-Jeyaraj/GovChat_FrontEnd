import type { Metadata } from "next";
import {
  Instrument_Sans,
  Noto_Sans,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
  Red_Hat_Mono,
  Wix_Madefor_Display,
} from "next/font/google";
import { ThemedToaster } from "@/components/ui/themed-toaster";
import "./globals.css";

const wixMadeforDisplay = Wix_Madefor_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const notoSansSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala", "latin"],
  variable: "--font-sinhala",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil", "latin"],
  variable: "--font-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GovCompass LK — Sri Lanka AI Public Information Assistant",
  description:
    "Trusted Sri Lankan Public Information & Civic Services AI Assistant supporting English, Sinhala, Tamil, and SinGlish/TanGlish.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${wixMadeforDisplay.variable} ${instrumentSans.variable} ${notoSans.variable} ${redHatMono.variable} ${notoSansSinhala.variable} ${notoSansTamil.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-on-background font-body selection:bg-primary-container selection:text-primary">
        {children}
        <ThemedToaster />
      </body>
    </html>
  );
}
