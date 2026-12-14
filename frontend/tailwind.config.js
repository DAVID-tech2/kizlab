/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0B2545',
        medical: '#176B87',
        aqua: '#64CCC5',
        tint: '#DAFFFB',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(11, 37, 69, 0.08)',
        'glass-lg': '0 16px 48px rgba(11, 37, 69, 0.14)',
      },
    },
  },
  plugins: [],
};
