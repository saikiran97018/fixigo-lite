import type { Metadata } from 'next'
import './globals.css'
import { LangProvider } from '@/components/shared/LangProvider'
import Chatbot from '@/components/shared/Chatbot'

export const metadata: Metadata = {
  title: 'Fixigo Lite — Local Service Booking',
  description: 'Book trusted local professionals — electricians, plumbers, appliance repair & more.',
  verification: {
    google: 'cbCKfXyC4WVqpkNMeHx7cCvKM6Pg9qVPQd8Xyt8QOdY',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <LangProvider>
          {children}
          <Chatbot />
        </LangProvider>
      </body>
    </html>
  )
}