import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeScript } from "@/components/theme-toggle";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Open-source security for your Linux servers, built for AI agents. Ask about your fleet in plain English, or let Vulnfrog wake an agent the moment something real happens.";

export const metadata: Metadata = {
  metadataBase: new URL("https://vulnfrog.com"),
  title: "Vulnfrog: Built to catch threats. Designed for your agents.",
  description,
  icons: { icon: "/vulnfrog-mark.png" },
  openGraph: {
    title: "Vulnfrog",
    description,
    url: "https://vulnfrog.com",
    images: ["/vulnfrog-mark.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: ThemeScript adds .dark or .light to this element before React hydrates.
    // data-scroll-behavior: in-page links scroll smoothly (globals.css), but Next keeps route changes instant.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
