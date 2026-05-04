import '@solana/wallet-adapter-react-ui/styles.css'
import './globals.css'

import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { SolanaProvider } from '@/components/solana-provider'

export const metadata: Metadata = {
  title: 'LaunchProof MVP',
  description: 'Launch-time certificate skeleton for Bags fee sharing.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <SolanaProvider>
          <AppShell>{children}</AppShell>
        </SolanaProvider>
      </body>
    </html>
  )
}
