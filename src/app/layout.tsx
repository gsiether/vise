import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vise — Financial clarity for young Australians",
  description:
    "Understand your super, HECS, and money — all in one place. Financial literacy for young Australians.",
  openGraph: {
    title: "Vise — Financial clarity for young Australians",
    description:
      "Understand your super, HECS, and money — all in one place. Financial literacy for young Australians.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="antialiased font-sans min-h-screen">
        {children}
      </body>
    </html>
  );
}
