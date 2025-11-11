import './globals.css'
import { ReactNode, Suspense } from 'react'
import Header from '../components/Header'
import ClientWrapper from '../components/ClientWrapper'
import { PreloaderProvider } from '../components/PreloaderContext'
import { ApplicationFormProvider } from '../components/ApplicationFormContext'
import GlobalPreloader from '../components/GlobalPreloader'
import Preloader from '../components/Preloader'
import nextDynamic from 'next/dynamic'
import type { Metadata, Viewport } from 'next'
import Footer from '../components/Footer'
import GlobalLoadingBar from '../components/GlobalLoadingBar'
import { getServerAuthContext } from '../lib/serverAuth'
import { getEmployer } from '../lib/employer'
import Script from 'next/script'

export const dynamic = 'force-dynamic'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://phoenixhired.com'
const socialImagePath = '/Phoenix.png'
const STATCOUNTER_NOSCRIPT_HTML = `
<div class="statcounter">
  <a title="Web Analytics" href="https://statcounter.com/" target="_blank" rel="noopener">
    <img
      class="statcounter"
      src="https://c.statcounter.com/13182643/0/fe849200/1/"
      alt="Web Analytics"
      referrerpolicy="no-referrer-when-downgrade"
    />
  </a>
</div>
`

// Lazy load client-side components
const BrowserCloseHandler = nextDynamic(
  () => import('../components/BrowserCloseHandler'),
  { 
    ssr: false,
    loading: () => null
  }
)

// --- Metadata ---
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'PhoenixHired - Find Your Dream Job',
    template: '%s | PhoenixHired'
  },
  description: 'Discover opportunities from verified employers — local-first, private hiring with modern technology.',
  keywords: ['jobs', 'careers', 'hiring', 'employment', 'recruitment', 'Lebanon', 'Hire Lebanese','Lebanese jobs'],
  authors: [{ name: 'PhoenixHired Team' }],
  creator: 'PhoenixHired',
  publisher: 'PhoenixHired',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    siteName: 'PhoenixHired',
    title: 'PhoenixHired - Find Your Dream Job',
    description: 'Discover opportunities from verified employers',
    images: [
      {
        url: socialImagePath,
        width: 1200,
        height: 630,
        alt: 'PhoenixHired - Find Your Dream Job',
      },
    ],
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PhoenixHired - Find Your Dream Job',
    description: 'Discover opportunities from verified employers',
    images: [socialImagePath],
    site: siteUrl,
  },
  icons: { 
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' }
    ],
    apple: '/apple-touch-icon.png'
  },
  manifest: '/manifest.json',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#F97316',
  colorScheme: 'light',
}

// --- Root Layout ---
export default async function RootLayout({ children }: { children: ReactNode }) {
  const { isSignedIn, userType, employerApproved, isPending } = await getServerAuthContext()
  let phoenixFlames: number | undefined

  if (isSignedIn && userType === 'employer') {
    const employer = await getEmployer()
    phoenixFlames = employer?.phoenixFlames
  }

  return (

    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground">
        <PreloaderProvider>
          <ClientWrapper isSignedIn={isSignedIn}>
            <ApplicationFormProvider>
              {/* Main Layout Structure */}
              <div className="min-h-dvh flex flex-col">
                {/* Header */}
                <Header
                  isSignedIn={isSignedIn}
                  userType={userType}
                  employerApproved={employerApproved}
                  isPending={isPending}
                  phoenixFlames={phoenixFlames}
                />

                {/* Main Content - NO padding here, let the header handle it */}
                <main id="main-content" className="flex-1 relative main-content-phoenix-bg">
                  <Suspense fallback={
                    <div className="flex items-center justify-center min-h-[400px]">
                      <Preloader isLoading={true} size="lg" text="Loading..." />
                    </div>
                  }>
                    {children}
                  </Suspense>
                </main>

                <Footer />
              </div>
            </ApplicationFormProvider>

            {/* Global Components */}
            <GlobalPreloader />

            {/* Client-side Handler */}
            <Suspense fallback={null}>
              <BrowserCloseHandler isSignedIn={isSignedIn} />
            </Suspense>
          </ClientWrapper>
        </PreloaderProvider>
        <Script
          id="google-adsense"
          strategy="afterInteractive"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4743085730966739"
          crossOrigin="anonymous"
        />
        <Script id="statcounter-config" strategy="afterInteractive">
          {`var sc_project=13182643; var sc_invisible=1; var sc_security="fe849200";`}
        </Script>
        <Script
          id="statcounter-loader"
          strategy="afterInteractive"
          src="https://www.statcounter.com/counter/counter.js"
        />
        <noscript dangerouslySetInnerHTML={{ __html: STATCOUNTER_NOSCRIPT_HTML }} />
      </body>
    </html>
  )
}
