import type { Metadata } from "next";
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
    <html lang="en">
      <body className="antialiased bg-gray-50 min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
