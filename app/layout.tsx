import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Faircom Invoice Generator',
  description: 'Generate professional invoices with AI - European formatting, 21% VAT, PDF export',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  )
}
