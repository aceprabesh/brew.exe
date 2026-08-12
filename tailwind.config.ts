import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#8B6914',
        secondary: '#3D3225',
        accent: '#E8DCC4',
        background: '#1A1612',
        surface: '#2A2420',
        'text-primary': '#F5EFE6',
        'text-muted': '#9C8B7A',
        highlight: '#D4A574',
      },
    },
  },
  plugins: [],
}
export default config
