import type { Metadata } from "next";
import { Bangers, Architects_Daughter } from "next/font/google";
import "./globals.css";

const bangers = Bangers({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bangers",
});

const architectsDaughter = Architects_Daughter({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-architects-daughter",
});

export const metadata: Metadata = {
  title: "College Football Dashboard",
  description:
    "A college football dashboard in the theme of Gendy Tartakovsky.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${bangers.variable} ${architectsDaughter.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
