/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'Sora', 'sans-serif'],
      },
      colors: {
        midnight: '#030917',
        surface: 'rgba(8, 15, 30, 0.65)',
        accent: '#6ce4c1',
        ember: '#ff8f70',
        glow: '#5c6ef6',
        mist: '#8ea2c6',
      },
      boxShadow: {
        glass: '0 24px 50px rgba(3, 8, 20, 0.45)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(circle at top, rgba(28,56,104,0.6), transparent 55%), linear-gradient(160deg, #020817, #050c1f 45%, #070f24)',
        'drop-gradient':
          'linear-gradient(135deg, rgba(108,228,193,0.35), rgba(92,110,246,0.25))',
        'progress-gradient': 'linear-gradient(120deg, #6ce4c1, #5c6ef6)',
      },
    },
  },
  plugins: [],
}

