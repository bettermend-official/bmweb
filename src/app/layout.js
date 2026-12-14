import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import ScrollToTop from "@/components/ScrollToTop";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata = {
  title: "Bettermend | The Regional Super App for Everyday Lifestyle",
  description:
    "Bettermend is a regional super app for Kerala, India, connecting communities with everyday home services, local shopping, and taxi mobility on one platform.",
  icons: {
    icon: [
      { url: "/favicon_emblem_sq.png", type: "image/png" },
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
      { url: "/logo.png", type: "image/png" },
    ],
    shortcut: "/favicon_emblem_sq.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-background text-text-main min-h-screen antialiased">
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
