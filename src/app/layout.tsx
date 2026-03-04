<<<<<<< HEAD
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import Script from 'next/script'
=======
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
<<<<<<< HEAD
  title: 'CityTransit - Sistema de Transporte Inteligente',
  description: 'Sistema inteligente de gestión de transporte público con IA y Machine Learning',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'CityTransit',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'CityTransit',
    title: 'CityTransit - Sistema de Transporte Inteligente',
    description: 'Sistema inteligente de gestión de transporte público con IA y Machine Learning',
  },
}

export const viewport: Viewport = {
  themeColor: '#6366f1',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
=======
  title: 'PayTransit - Sistema de Pago Inteligente',
  description: 'Sistema de pago inteligente para transporte público',
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
<<<<<<< HEAD
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className={inter.className}>
        <Providers>{children}</Providers>
        <Script
          id="sw-registration"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('ServiceWorker registered:', registration.scope);
                    })
                    .catch(function(error) {
                      console.log('ServiceWorker registration failed:', error);
                    });
                });
              }
            `,
          }}
        />
=======
      <body className={inter.className}>
        <Providers>{children}</Providers>
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      </body>
    </html>
  )
}
