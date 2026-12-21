import QueryProvider from "@/state/providers/query-provider";
import type { Metadata } from "next";
import PlausibleProvider from 'next-plausible';
import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';
import { NavigationProvider } from "@/state/providers/global-provider";
import "./globals.css";

const serif = Source_Serif_4({
  subsets: ['latin'],
  weight: ["400", "700"],
  display: 'swap',
  variable: '--font-serif',
})

const sans = Source_Sans_3({
  weight: ["400", "600", "700"],
  subsets: ['latin'],
  display: 'swap'

})


export const metadata: Metadata = {
  metadataBase: new URL('https://stadnamn.no'),
  title: {
    template: "%s - stadnamn.no",
    default: "stadnamn.no"
  },
  description: "Språksamlinganes nasjonale søketeneste for stadnamn, utvikla ved Universitetsbiblioteket i Bergen",
  openGraph: {
    type: 'website',
    siteName: 'stadnamn.no',
    locale: 'no_NO',
    images: ["/icon.svg"],
  },
  twitter: {
    card: "summary",
    images: ["/icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="no"
      className={`${serif.variable} ${sans.className}`}
    >
      <head>
        <PlausibleProvider domain="stadnamn.no" />
      </head>
      <body className="bg-neutral-900 flex flex-col min-h-[100svh] overflow-x-hidden">
        <NavigationProvider>
          <QueryProvider>
            {children}
          </QueryProvider>
        </NavigationProvider>

      </body>
    </html>
  );
}

