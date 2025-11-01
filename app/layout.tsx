import './globals.css'
import { ReactNode, Suspense } from 'react'
import Header from '../components/Header'
import { AuthModalProvider } from '../components/AuthModalContext'
import { PreloaderProvider } from '../components/PreloaderContext'
import { ApplicationFormProvider } from '../components/ApplicationFormContext'
import GlobalPreloader from '../components/GlobalPreloader'
import Preloader from '../components/Preloader'
import nextDynamic from 'next/dynamic'
import { getEntityFromToken } from '../lib/auth'
import { cookies } from 'next/headers'
import type { Metadata, Viewport } from 'next'
import Footer from '../components/Footer'
import GlobalLoadingBar from '../components/GlobalLoadingBar'
import { UserType } from './constants/menuConfig'

export const dynamic = 'force-dynamic'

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
  title: {
    default: 'JobBoard - Find Your Dream Job',
    template: '%s | JobBoard'
  },
  description: 'Discover opportunities from verified employers — local-first, private hiring with modern technology.',
  keywords: ['jobs', 'careers', 'hiring', 'employment', 'recruitment'],
  authors: [{ name: 'JobBoard Team' }],
  creator: 'JobBoard',
  publisher: 'JobBoard',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    siteName: 'JobBoard',
    title: 'JobBoard - Find Your Dream Job',
    description: 'Discover opportunities from verified employers',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JobBoard - Find Your Dream Job',
    description: 'Discover opportunities from verified employers',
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
  themeColor: '#b1f100',
  colorScheme: 'light',
}

// --- Root Layout ---
export default async function RootLayout({ children }: { children: ReactNode }) {
  let isSignedIn = false
  let userType: UserType = null
  let employerApproved: boolean | null = null
  let isPending = false

  try {
    const token = cookies().get('token')?.value
    if (token) {
      const entity = await getEntityFromToken(token)
      isSignedIn = !!entity
      const entityType = entity?.type as string | undefined
      if (entityType === 'candidate_pending') {
        userType = 'candidate'
      } else if (entityType === 'employer_pending') {
        userType = 'employer_pending'
      } else {
        userType = (entityType as UserType) ?? null
      }
      const employerEntity = (entity as any)?.employer
      employerApproved = userType === 'employer' ? employerEntity?.approved ?? null : null
      isPending = entityType === 'candidate_pending' || entityType === 'employer_pending'
    }
  } catch (error) {
    console.error('Error parsing auth token:', error)
    // Continue with default values
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground">
        <PreloaderProvider>
          <GlobalLoadingBar />
          <AuthModalProvider isSignedIn={isSignedIn}>
            <ApplicationFormProvider>
              {/* Main Layout Structure */}
              <div className="min-h-dvh flex flex-col">
                {/* Header */}
                <Header
                  isSignedIn={isSignedIn}
                  userType={userType}
                  employerApproved={employerApproved}
                  isPending={isPending}
                />

                {/* Main Content - NO padding here, let the header handle it */}
                <main id="main-content" className="flex-1">
                  <Suspense fallback={
                    <div className="flex items-center justify-center min-h-[400px]">
                      <Preloader isLoading={true} size="lg" text="Loading..." />
                    </div>
                  }>
                    {children}
                  </Suspense>
                </main>

                {/* Footer - pushed to bottom */}
                <Footer />
              </div>
            </ApplicationFormProvider>
          </AuthModalProvider>

          {/* Global Components */}
          <GlobalPreloader />

          {/* Client-side Handler */}
          <Suspense fallback={null}>
            <BrowserCloseHandler isSignedIn={isSignedIn} />
          </Suspense>
        </PreloaderProvider>
      </body>
    </html>
  )
}
