import type { Metadata, Viewport } from "next";
import { Martian_Mono } from "next/font/google";
import "./globals.css";

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "NEOFORGE · Good things are coming",
  description: "NEOFORGE is a software development company. Good things are coming.",
};

export const viewport: Viewport = {
  themeColor: "#1b1d24",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={martian.variable} suppressHydrationWarning>
      <head>
        {/* Lets CSS hold back the static logo until the glyph forge takes over. */}
        <script>{`document.documentElement.classList.add("js")`}</script>
      </head>
      <body>{children}</body>
    </html>
  );
}
