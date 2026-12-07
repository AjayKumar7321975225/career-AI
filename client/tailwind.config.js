/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B1120',
          900: '#101828',
          800: '#1D2939',
          700: '#344054',
        },
        indigoBrand: {
          DEFAULT: '#635BFF',
          hover: '#5148E5',
          light: '#EEF2FF',
        },
        cyanAccent: {
          DEFAULT: '#22D3EE',
          dark: '#0891B2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(16, 24, 40, 0.06), 0 2px 8px -2px rgba(16, 24, 40, 0.04)',
        glow: '0 0 32px rgba(99, 91, 255, 0.22)',
      },
    },
  },
  plugins: [],
};
