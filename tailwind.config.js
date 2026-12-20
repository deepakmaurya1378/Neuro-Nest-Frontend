/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Page titles and big dates only. Single weight: never pair with font-bold.
        display: ['"Young Serif"', 'Georgia', 'serif'],
      },
      colors: {
        // Calm teal: primary actions, links, focus.
        brand: {
          50: '#effaf8',
          100: '#d7f2ec',
          200: '#b0e4da',
          300: '#7fcfc2',
          400: '#4fb3a6',
          500: '#33978b',
          600: '#277a71',
          700: '#22625b',
          800: '#1f4f4a',
          900: '#183c38',
          950: '#12312d',
        },
        // Neutrals carry a little of the brand's green so surfaces feel layered, not grey.
        // 500 is the lightest step that is readable as text; 400 and below are for icons and lines.
        stone: {
          50: '#eff4f2',
          100: '#e4ece9',
          200: '#d2deda',
          300: '#b2c3be',
          400: '#849993',
          500: '#546964',
          600: '#425550',
          700: '#30423e',
          800: '#20322e',
          900: '#12231f',
        },
        // Soft lavender: secondary accents.
        accent: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          500: '#8b7fd6',
          600: '#6456b5',
          700: '#52469a',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(18, 49, 45, 0.06), 0 8px 24px -8px rgba(18, 49, 45, 0.12)',
        lift: '0 2px 4px rgba(18, 49, 45, 0.06), 0 20px 40px -12px rgba(18, 49, 45, 0.24)',
        well: 'inset 0 1px 3px rgba(18, 49, 45, 0.10)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        'scale-in': { from: { opacity: 0, transform: 'scale(0.97)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out both',
        'scale-in': 'scale-in 0.18s ease-out both',
      },
    },
  },
  plugins: [],
};
