import type { Metadata } from "next";
import {
  Bowlby_One,
  Caveat,
  Inter,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const bowlbyOne = Bowlby_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const interReading = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-reading",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://aiq-test-dun.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AIQ — Can you tell what's real?",
    template: "%s · AIQ",
  },
  description:
    "An interactive internet game testing whether you can distinguish human-created writing and photography from AI-generated content. 15 questions, no sign-up.",
  openGraph: {
    title: "AIQ — Can you tell what's real?",
    description:
      "Test your instincts against human and AI content in 2 minutes. Discover your AIQ score and challenge friends.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AIQ — Can you tell what's real?",
    description:
      "15 questions. 2 minutes. No sign-up. Discover your AIQ and challenge your friends.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bowlbyOne.variable} ${plusJakarta.variable} ${interReading.variable} ${caveat.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col text-[#053D2E] font-sans selection:bg-[#FAFF8B] selection:text-[#053D2E]">
        {children}
      </body>
    </html>
  );
}
