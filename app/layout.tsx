import type { Metadata, Viewport } from "next"
import { Inter, Fraunces } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import { ThemeProvider } from "@/components/ThemeProvider"
import { DatabaseProvider } from "@/lib/database-context"
import { ToastProvider } from "@/components/ui/luxury-toast"
import ConditionalLayout from "@/components/ConditionalLayout"
import JsonLd from "@/components/JsonLd"
import { generateMetadata } from "@/lib/seo-config"
import { studioSchema, websiteSchema } from "@/lib/schema"
import { getActiveServices, getWhatsAppNumber } from "@/lib/content"
import { isTurnstileConfigured } from "@/lib/turnstile"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
})

export const metadata: Metadata = generateMetadata({ path: "/" })

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F6F2" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0C0B" },
  ],
  colorScheme: "dark light",
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [whatsapp, services] = await Promise.all([getWhatsAppNumber(), getActiveServices()])
  const turnstileSiteKey = isTurnstileConfigured() ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY : undefined

  return (
    <html lang="id" className="dark bg-background" suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="uXt5flb09gzMYjciDairuMSOyIUzuD3a1xrPV8RZsEI" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Madiun Photography" />
      </head>
      <body className={`${inter.variable} ${fraunces.variable} font-sans antialiased`}>
        <JsonLd data={studioSchema} />
        <JsonLd data={websiteSchema} />
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-38YVB9VHYH" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-38YVB9VHYH');
        `}</Script>
        <Script id="google-tag-manager" strategy="afterInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-M75R3SVR');
        `}</Script>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-M75R3SVR"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-CWR7G80ZMX" />
        <Script id="google-analytics-2">
          {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', 'G-CWR7G80ZMX');
        `}
        </Script>

        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <ToastProvider>
            <DatabaseProvider>
              {/* ConditionalLayout handles hiding Navbar/Footer on /admin */}
              <ConditionalLayout whatsapp={whatsapp} services={services} turnstileSiteKey={turnstileSiteKey}>
                {children}
              </ConditionalLayout>
            </DatabaseProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
