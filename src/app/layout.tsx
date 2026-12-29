import type { Metadata } from "next";
import { Antic_Didone, Geist } from "next/font/google";
import "./globals.css";
import { getSiteConfig } from "@/lib/store";
import { SiteProvider } from "@/components/providers/SiteProvider";
import { SiteShell } from "@/components/layout/SiteShell";

export const dynamic = "force-dynamic";

const anticDidone = Antic_Didone({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-antic-didone",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: config.brand.seoTitle,
    description: config.brand.seoDescription,
    icons: {
      icon: config.brand.faviconUrl,
      shortcut: config.brand.faviconUrl,
      apple: config.brand.faviconUrl,
    },
    openGraph: {
      title: config.brand.seoTitle,
      description: config.brand.seoDescription,
      siteName: config.brand.name,
      type: "website",
      images: [
        {
          url: config.homepage.hero.posterUrl,
          alt: config.brand.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: config.brand.seoTitle,
      description: config.brand.seoDescription,
      images: [config.homepage.hero.posterUrl],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getSiteConfig();

  return (
    <html
      lang="en"
      className={`${anticDidone.variable} ${geistSans.variable}`}
    >
      <body className="min-h-screen bg-mercury-ui-primary text-mercury-ui-text-primary antialiased">
        <SiteProvider initialConfig={config}>
          <SiteShell>{children}</SiteShell>
        </SiteProvider>
      </body>
    </html>
  );
}
