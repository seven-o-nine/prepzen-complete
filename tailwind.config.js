export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          bg: '#f3f5f1',
          card: '#ffffff',
          accent: '#4a7362',
          darkBg: '#141917',
          darkCard: '#1b221f',
          darkAccent: '#7aa894'
        }
      }
    }
  },
  plugins: []
};
