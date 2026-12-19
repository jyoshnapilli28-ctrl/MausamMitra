/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        frost: {
          bg: '#0B1120',
          surface: '#172338',
          elevated: '#1E2E48',
          border: '#263854',
          'border-strong': '#334A6E',
          accent: '#38BDF8',
          'accent-alt': '#67E8F9',
          'accent-muted': 'rgba(56, 189, 248, 0.14)',
          text: '#F1F5F9',
          muted: '#94A3B8',
          subtle: '#7C8FA6',
          ml: '#C084FC',
          warn: '#F59E0B',
          danger: '#F87171',
          ok: '#34D399',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(2, 6, 23, 0.35), 0 0 0 1px rgba(38, 56, 84, 0.65)',
        focus: '0 0 0 2px #0B1120, 0 0 0 4px #38BDF8',
      },
    },
  },
  plugins: [],
};
