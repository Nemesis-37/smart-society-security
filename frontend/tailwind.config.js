/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Requested Design Palette
        primary: {
          DEFAULT: '#DC2626',
          hover: '#EF4444',
          active: '#B91C1C',
          dark: '#991B1B',
        },
        crimson: {
          950: '#2a0408',
          900: '#450a0a',
          800: '#7f1d1d',
          700: '#b91c1c',
          600: '#dc2626',
          500: '#ef4444',
          400: '#f87171',
          300: '#fca5a5',
        },
        graphite: {
          bg: '#101114',        // Background
          sub: '#181A20',       // Secondary background
          surface: '#20232B',   // Surface
          elevated: '#282C37',  // Elevated surface
          border: '#2A2E39',    // Elegant border
          borderLight: '#3E4453',
        },
        slate: {
          primary: '#F8FAFC',   // Primary text
          secondary: '#A1A1AA', // Secondary text
          muted: '#71717A',
        },
        status: {
          success: '#22C55E',   // Entry Allowed
          danger: '#DC2626',    // Entry Rejected
          warning: '#F59E0B',   // Warning
          info: '#3B82F6',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'tactical': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)',
        'tactical-lg': '0 10px 30px -5px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        'glow-crimson': '0 0 20px -3px rgba(220, 38, 38, 0.35)',
        'glow-success': '0 0 20px -3px rgba(34, 197, 94, 0.35)',
        'glow-warning': '0 0 20px -3px rgba(245, 158, 11, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scan': 'scan 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          '0%, 100%': { transform: 'translateY(0%)' },
          '50%': { transform: 'translateY(100%)' },
        }
      }
    },
  },
  plugins: [],
}
