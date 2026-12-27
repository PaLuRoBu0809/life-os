const {
  COLOR,
  COLOR_AREA,
  COLOR_ESTADO,
  COLOR_GOOGLE,
  FUENTE,
  RADIO,
  TIPOGRAFIA,
} = require('./src/shared/ui/tokens.ts');

const px = (n) => `${n}px`;
const mapear = (objeto, fn) =>
  Object.fromEntries(Object.entries(objeto).map(([k, v]) => [k, fn(v)]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    // Reemplaza la paleta de Tailwind: solo existen los colores de los tokens (DR-10).
    colors: {
      transparent: 'transparent',
      ...COLOR,
      ...COLOR_AREA,
      ...COLOR_ESTADO,
      google: COLOR_GOOGLE,
    },
    fontSize: mapear(TIPOGRAFIA, ({ tamano, linea }) => [px(tamano), { lineHeight: px(linea) }]),
    fontFamily: mapear(FUENTE, (fuente) => [fuente]),
    borderRadius: mapear(RADIO, px),
  },
  plugins: [],
};
