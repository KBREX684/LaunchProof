'use client'

import { animate, stagger } from 'animejs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { LaunchProofLogo } from '@/components/launchproof-logo'
import { WalletButton } from '@/components/wallet-button'

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/preflight', label: 'Preflight' },
  { href: '/proof/demo-proof-1', label: 'FeeProof' },
  { href: '/directory', label: 'Directory' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = pageRef.current

    if (
      !root ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const targets = root.querySelectorAll(
      '[data-page-motion] main > section, [data-page-motion] main > article, [data-page-motion] main > div, [data-page-motion] > section',
    )
    const animation = animate(targets, {
      opacity: [0, 1],
      y: [10, 0],
      delay: stagger(28),
      duration: 340,
      ease: 'outCubic',
    })
    const logoAnimation = animate(root.querySelectorAll('.lp-logo-path'), {
      strokeDashoffset: [52, 0],
      delay: stagger(60),
      duration: 520,
      ease: 'outCubic',
    })

    return () => {
      animation.revert()
      logoAnimation.revert()
    }
  }, [pathname])

  return (
    <div className="min-h-screen" ref={pageRef}>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-5 pt-3">
        <div className="pointer-events-auto mx-auto flex min-h-16 max-w-6xl flex-col gap-4 rounded-[28px] border border-white/70 bg-white/68 px-5 py-3 shadow-[0_18px_70px_rgba(17,24,39,0.12)] backdrop-blur-xl md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-3 text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5"
            >
              <LaunchProofLogo />
              <span className="text-lg font-semibold tracking-tight">
                LaunchProof
              </span>
            </Link>
            <nav className="flex min-w-0 gap-1 rounded-full border border-white/70 bg-white/62 p-1 text-sm text-gray-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_30px_rgba(17,24,39,0.06)] backdrop-blur-xl">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3 py-1.5 font-medium transition-colors duration-150 ${
                    pathname === item.href ||
                    (item.href !== '/' && pathname.startsWith(item.href))
                      ? 'bg-ink text-white shadow-sm'
                      : 'hover:bg-gray-50 hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="wallet-stable-slot">
            <WalletButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-8 pt-28">
        <div data-page-motion>{children}</div>
      </main>
    </div>
  )
}
