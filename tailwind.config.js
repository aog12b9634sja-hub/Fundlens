/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#E6F1FB',
          100: '#B5D4F4',
          500: '#185FA5',
          800: '#0C447C',
          900: '#042C53',
        },
        amber: {
          50:  '#FAEEDA',
          500: '#BA7517',
          800: '#633806',
        },
        success: {
          50:  '#EAF3DE',
          500: '#3B6D11',
          800: '#27500A',
        },
        danger: {
          50:  '#FCEBEB',
          500: '#A32D2D',
          800: '#791F1F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': '10px',
        xs: '11px',
        sm: '12px',
        base: '13px',
      },
    },
  },
  plugins: [],
}
