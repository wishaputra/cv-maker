import type { Metadata } from "next";
import ThemeScript from "@/components/ThemeScript";
import "./globals.css";

export const metadata: Metadata = {
  title: "CV Maker",
  description: "Create a professional CV/resume and export it as a PDF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-gray-50 dark:bg-gray-900 min-h-screen overflow-x-hidden">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
