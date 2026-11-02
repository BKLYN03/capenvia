import type { Metadata } from "next";
import { Geist_Mono, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://destimatch-frontend-staging.vercel.app"),
  title: {
    default: "CapEnvia - Vos envies donnent le cap.",
    template: "%s | CapEnvia",
  },
  description:
    "CapEnvia vous aide à choisir une destination selon vos envies, votre budget, votre période de voyage et votre façon de voyager.",
  applicationName: "CapEnvia",
  keywords: [
    "voyage",
    "destination",
    "recommandation voyage",
    "matching voyage",
    "CapEnvia",
    "city break",
    "vacances",
  ],
  authors: [{ name: "CapEnvia" }],
  creator: "CapEnvia",
  publisher: "CapEnvia",
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: {
    title: "CapEnvia - Vos envies donnent le cap.",
    description:
      "Comparez des destinations et trouvez celle qui correspond le mieux à vos envies, votre budget et votre style de voyage.",
    siteName: "CapEnvia",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "CapEnvia - Vos envies donnent le cap.",
    description:
      "Un assistant de décision pour trouver, comparer et sauvegarder vos destinations de voyage.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${inter.variable} ${playfair.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
