"use client"

import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body className={`${inter.className} bg-violet-50 min-h-screen`}>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
