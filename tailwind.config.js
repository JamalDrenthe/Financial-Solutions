export default {
  content: ['./index.html', './src/**/*.{js,jsx,mjs}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#09090B',
        surface: '#111114',
        raised: '#16161A',
        field: '#0E0E12',
        stroke: '#24242B',
        'stroke-strong': '#34343E',
        ink: '#FAFAFA',
        muted: '#A1A1AA',
        cobalt: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: '#60A5FA',
        },
      },
    },
  },
  plugins: [],
};
