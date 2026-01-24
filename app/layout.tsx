import './globals.css'
import { ReactNode, Suspense } from 'react'
import Header from '../components/Header'
import ClientWrapper from '../components/ClientWrapper'
import { PreloaderProvider } from '../components/PreloaderContext'
import { ApplicationFormProvider } from '../components/ApplicationFormContext'

import GlobalPreloader from '../components/GlobalPreloader'
import ImagePreloader from '../components/ImagePreloader'
import Preloader from '../components/Preloader'
import nextDynamic from 'next/dynamic'
import type { Metadata, Viewport } from 'next'
import Footer from '../components/Footer'
import { getServerAuthContext } from '../lib/serverAuth'
import { getEmployer } from '../lib/employer'

import MainContent from '../components/MainContent'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://phoenixhired.com'
const socialImagePath = '/opengraph-image'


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
                <MainContent>
                  <Suspense fallback={
                    <div className="flex items-center justify-center min-h-[400px]">
                      <Preloader isLoading={true} size="lg" text="Loading..." />
                    </div>
                  }>
                    {children}
                  </Suspense>
                </MainContent>

                <Footer />
              </div>
            </ApplicationFormProvider>

            {/* Global Components */}
            <GlobalPreloader />
            <ImagePreloader />

            {/* Client-side Handler */}
            <Suspense fallback={null}>
              <BrowserCloseHandler isSignedIn={isSignedIn} />
            </Suspense>
          </ClientWrapper>
        </PreloaderProvider>

      </body>
    </html>
  )
}
