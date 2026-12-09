/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        pastel: {
          pink: '#fce7f3',
          rose: '#fbcfe8',
          lavender: '#ede9fe',
          purple: '#ddd6fe',
          sky: '#e0f2fe',
          mint: '#d1fae5',
          cream: '#fffbeb',
          peach: '#ffedd5',
        },
      },
      boxShadow: {
        'toy': '0 6px 0 rgba(0, 0, 0, 0.09), 0 10px 20px rgba(236, 72, 153, 0.12)',
        'toy-sm': '0 4px 0 rgba(0, 0, 0, 0.08), 0 6px 12px rgba(139, 92, 246, 0.1)',
        'soft-card': '0 10px 30px -5px rgba(236, 72, 153, 0.15)',
      },
    },
  },
  plugins: [],
};
