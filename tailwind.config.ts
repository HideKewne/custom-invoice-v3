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
        // Invoice theme colors
        'invoice-bg': '#132342',
        'invoice-card': '#24315a',
        'invoice-accent': '#14dcfb',
        'invoice-accent-light': '#13eefd',
        'invoice-text': '#e9fcff',
        'invoice-muted': '#6ee6fabd',
        'invoice-highlight': '#0ad8fe',
        'invoice-ribbon': '#0d4b8c',
        'invoice-bank': '#17699d',
        'invoice-table-header': '#183971',
        'invoice-table-row': '#18345b',
      },
      fontFamily: {
        sans: ['Segoe UI', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
