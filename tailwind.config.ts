import type { Config } from "tailwindcss";
import svgToDataUri from "mini-svg-data-uri";
import { default as flattenColorPalette } from "tailwindcss/lib/util/flattenColorPalette";

const config = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        spotlight: {
          "0%": {
            opacity: "0",
            transform: "translate(-72%, -62%) scale(0.5)",
          },
          "100%": {
            opacity: "1",
            transform: "translate(-50%,-40%) scale(1)",
          },
        },
        shimmer: {
          from: {
            backgroundPosition: "0 0",
          },
          to: {
            backgroundPosition: "-200% 0",
          },
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '200% 0' },

        },
        moveHorizontal: {
          "0%": {
            transform: "translateX(-50%) translateY(-10%)",
          },
          "50%": {
            transform: "translateX(50%) translateY(10%)",
          },
          "100%": {
            transform: "translateX(-50%) translateY(-10%)",
          },
        },
        moveInCircle: {
          "0%": {
            transform: "rotate(0deg)",
          },
          "50%": {
            transform: "rotate(180deg)",
          },
          "100%": {
            transform: "rotate(360deg)",
          },
        },
        moveVertical: {
          "0%": {
            transform: "translateY(-50%)",
          },
          "50%": {
            transform: "translateY(50%)",
          },
          "100%": {
            transform: "translateY(-50%)",
          },
        },
        scroll: {
          to: {
            transform: "translate(calc(-50% - 0.5rem))",
          },
        },
        "border-beam": {
          "100%": {
            "offset-distance": "100%",
          },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(6%, 8%, 0) scale(1.08)' },
          '66%': { transform: 'translate3d(-4%, 4%, 0) scale(0.95)' },
        },
        scrollcue: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(200%)' },
        },
        marquee: {
          to: { transform: 'translateX(-50%)' },
        },
        rotateSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        rotateFast: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        ripple3d: {
          '0%': {
            transform: 'translate(-50%, -50%) rotateX(72deg) scale(0.35)',
            opacity: '0',
          },
          '15%': { opacity: '1' },
          '100%': {
            transform: 'translate(-50%, -50%) rotateX(72deg) scale(2.6)',
            opacity: '0',
          },
        },
        haloPulse: {
          '0%, 100%': { opacity: '0.5', transform: 'translate(-50%, -50%) scale(1)' },
          '50%': { opacity: '0.72', transform: 'translate(-50%, -50%) scale(1.08)' },
        },
        // Grows via width/height, not scale, so the border stays a crisp 2px
        // instead of being blown up into a thick blurry band.
        rippleBurst: {
          '0%': {
            width: '6rem',
            height: '6rem',
            opacity: '1',
            transform: 'translate(-50%, -50%) rotateX(72deg)',
          },
          '70%': { opacity: '0.35' },
          '100%': {
            width: '220vmax',
            height: '220vmax',
            opacity: '0',
            transform: 'translate(-50%, -50%) rotateX(0deg)',
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        spotlight: "spotlight 5s ease .75s 1 forwards",
        shimmer: "shimmer 2s linear infinite",
        first: "moveVertical 30s ease infinite",
        second: "moveInCircle 20s reverse infinite",
        third: "moveInCircle 40s linear infinite",
        fourth: "moveHorizontal 40s ease infinite",
        fifth: "moveInCircle 20s ease infinite",
        scroll:
          "scroll var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite",
        "border-beam": "border-beam calc(var(--duration)*1s) infinite linear",
        rotateSlow: 'rotateSlow 5s linear infinite',
        rotateFast: 'rotateFast 1s linear infinite',
        ripple3d: 'ripple3d 4.5s cubic-bezier(0, 0, 0.2, 1) infinite',
        haloPulse: 'haloPulse 9s ease-in-out infinite',
        rippleBurst: 'rippleBurst 1.8s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
      shimmer: 'shimmer 1.5s infinite linear',
      boxShadow: {
        'glow-accent': '0 0 0 4px rgba(203,174,249,0.18), 0 0 16px rgba(203,174,249,0.6)',
        'glow-soft': '0 0 48px rgba(203,174,249,0.25)',
        card: '0 8px 24px rgba(0,0,0,0.45)',
        lifted: '0 24px 48px rgba(0,0,0,0.55)',
        input: `0px 2px 3px -1px rgba(0,0,0,0.1), 0px 1px 0px 0px rgba(25,28,33,0.02), 0px 0px 0px 1px rgba(25,28,33,0.08)`,
      },
      // Mirrors the Figma file's Primitives + Color collections (docs/DESIGN-TOKENS.md)
      colors: {
        'custom-purple-icon': '#cbaeF9',
        ink: {
          900: '#000319', 800: '#050a24', 700: '#0b1230', 600: '#141c3d',
          500: '#1f2850', 400: '#2e3864', 300: '#44507e',
        },
        violet: {
          100: '#efe6ff', 200: '#e2cbff', 300: '#cbaef9', 400: '#a989f0',
          500: '#8463e6', 600: '#5f45d4', 700: '#393bb2', 800: '#2a2b84',
        },
        paper: { 50: '#f7f9ff', 100: '#dbeafe', 200: '#afc0de', 300: '#8695b5', 400: '#5d6a88' },
        // semantic aliases
        page: 'var(--color-bg-page)',
        surface: 'var(--color-bg-surface)',
        raised: 'var(--color-bg-raised)',
        overlay: 'var(--color-bg-overlay)',
        fg: {
          DEFAULT: 'var(--color-text-primary)',
          body: 'var(--color-text-body)',
          muted: 'var(--color-text-muted)',
          disabled: 'var(--color-text-disabled)',
          accent: 'var(--color-text-accent)',
        },
        line: {
          subtle: 'var(--color-border-subtle)',
          DEFAULT: 'var(--color-border-default)',
          accent: 'var(--color-border-accent)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Text styles from Figma: [size, { lineHeight, letterSpacing }]
      fontSize: {
        'display-xl': ['4.5rem', { lineHeight: '1.04', letterSpacing: '-0.02em', fontWeight: '900' }],
        'display-l': ['3.5rem', { lineHeight: '1.08', letterSpacing: '-0.015em', fontWeight: '900' }],
        'display-m': ['2.5rem', { lineHeight: '1.12', letterSpacing: '-0.01em', fontWeight: '800' }],
        'heading-l': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.005em', fontWeight: '700' }],
        'heading-m': ['1.5rem', { lineHeight: '1.3', letterSpacing: '-0.0025em', fontWeight: '700' }],
        'heading-s': ['1.125rem', { lineHeight: '1.4', fontWeight: '600' }],
        'body-l': ['1.125rem', { lineHeight: '1.6' }],
        'body-m': ['1rem', { lineHeight: '1.65' }],
        'body-s': ['0.875rem', { lineHeight: '1.6' }],
        'label-m': ['0.875rem', { lineHeight: '1.2', letterSpacing: '0.02em', fontWeight: '500' }],
        'label-s': ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.08em', fontWeight: '600' }],
      },
      borderRadius: {
        'token-sm': '6px',
        'token-md': '12px',
        'token-lg': '20px',
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    addVariablesForColors,
    function ({ matchUtilities, theme }: any) {
      matchUtilities(
        {
          "bg-grid": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="100" height="100" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
            )}")`,
          }),
          "bg-grid-small": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="8" height="8" fill="none" stroke="${value}"><path d="M0 .5H31.5V32"/></svg>`
            )}")`,
          }),
          "bg-dot": (value: any) => ({
            backgroundImage: `url("${svgToDataUri(
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="none"><circle fill="${value}" id="pattern-circle" cx="10" cy="10" r="1.6257413380501518"></circle></svg>`
            )}")`,
          }),
        },
        { values: flattenColorPalette(theme("backgroundColor")), type: "color" }
      );
    },
  ],
} satisfies Config;

function addVariablesForColors({ addBase, theme }: any) {
  let allColors = flattenColorPalette(theme("colors"));
  let newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val])
  );

  addBase({
    ":root": newVars,
  });
}

export default config;
