/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0F172A',       // Deep Slate Navy (Primary)
        crimson: '#BE123C',    // Clinical Crimson (Secondary)
        'crimson-dark': '#9F1239',
        coral: '#FDA4AF',      // Soft Coral / Rose Accent
        'rose-tint': '#FFF1F2',
        surface: '#F8FAFC',    // Cool Slate Background Surface
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 30px rgba(15, 23, 42, 0.06)',
        'glass-lg': '0 18px 48px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
