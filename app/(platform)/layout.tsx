import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Navbar } from '@/components/platform/navbar'
import { ThemeProvider } from '@/components/platform/theme-provider'
import { StarField } from '@/components/platform/star-field'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: {
    default: 'Wonderland - Browser Gaming Platform',
    template: '%s | Wonderland',
  },
  description: 'Play Space Jump and other classic arcade games, compete on leaderboards, earn coins, and customize your profile.',
}

export const viewport: Viewport = {
  themeColor: '#08080f',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function PlatformLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider>
          <div className="space-bg" />
          <StarField />
          <Navbar />
          <main className="relative pt-16">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  )
}
