import { Playfair_Display, Sora } from "next/font/google";
import "./globals.css";
import "./n8n-chat.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata = {
  title: "Location Aware Hero",
  description: "Local intelligence, global brand presence.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${playfair.variable} ${sora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
