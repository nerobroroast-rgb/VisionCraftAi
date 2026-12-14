import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AppToaster } from "@/components/layout/toaster";

export const metadata: Metadata = {
  title: "VisionCraft AI — Dream it. Visualise it. Create it.",
  description: "Turn your dreams, goals and aspirations into a beautiful personalised vision board with AI.",
  applicationName: "VisionCraft AI",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <AppToaster />
      </body>
    </html>
  );
}
