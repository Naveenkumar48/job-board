/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1A56A0',
        secondary: '#0F3460',
        accent: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706'
      }
    },
  },
  plugins: [],
};
