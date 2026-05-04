import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/app/**/*.{ts,tsx}', './src/components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        muted: '#6b7280',
        paper: '#fffdf8',
        line: '#e5e7eb',
        success: '#0f766e',
        warning: '#b45309',
      },
    },
  },
  plugins: [],
}

export default config
