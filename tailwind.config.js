/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FAF7F2',
        'bg-secondary': '#F2EDE6',
        surface: '#FFFFFF',
        border: '#E8E0D5',
        primary: '#7C6E5E',
        'primary-dark': '#5C5048',
        accent: '#C17F5A',
        'accent-light': '#E8C4A8',
        good: '#7A9E7E',
        'good-light': '#D4E8D6',
        hard: '#C17A6F',
        'hard-light': '#F0D5D2',
        neutral: '#A89880',
        'text-primary': '#2C2420',
        'text-secondary': '#6B5F55',
        'text-muted': '#A89880',
      },
      fontFamily: {
        display: ['Lora', 'Georgia', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '20px',
        xl: '28px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(44,36,32,0.06)',
        md: '0 4px 16px rgba(44,36,32,0.08)',
        lg: '0 8px 32px rgba(44,36,32,0.12)',
      },
    },
  },
  plugins: [],
}
