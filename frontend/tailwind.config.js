/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Evince brand palette
        primary: {
          50: '#FFF5F0', 100: '#FFE8DC', 200: '#FBCDB7', 300: '#F4A681', 400: '#EB7D4E',
          500: '#E65324', 600: '#D9471C', 700: '#B83A17', 800: '#913117', 900: '#702A18',
        },
        // Cool, low-contrast neutral surfaces
        neutral: {
          50: '#F7F8F9', 100: '#EEF1F3', 200: '#E1E6E9', 300: '#CCD4DA', 400: '#A6B1BA',
          500: '#788692', 600: '#5D6B78', 700: '#43515E', 800: '#293744', 900: '#17232F',
        },
        gray: {
          50: '#F7F8F9', 100: '#EEF1F3', 200: '#E1E6E9', 300: '#CCD4DA', 400: '#A6B1BA',
          500: '#788692', 600: '#5D6B78', 700: '#43515E', 800: '#293744', 900: '#17232F',
        },
        // Semantic Colors
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'DM Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: '0.75rem',      // 12px
        sm: '0.875rem',     // 14px
        base: '1rem',       // 16px
        lg: '1.125rem',     // 18px
        xl: '1.25rem',      // 20px
        '2xl': '1.5rem',    // 24px
        '3xl': '1.875rem',  // 30px
        '4xl': '2.25rem',   // 36px
        '5xl': '3rem',      // 48px
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75',
      },
      spacing: {
        0: '0',
        1: '0.25rem',   // 4px
        2: '0.5rem',    // 8px
        3: '0.75rem',   // 12px
        4: '1rem',      // 16px
        5: '1.25rem',   // 20px
        6: '1.5rem',    // 24px
        8: '2rem',      // 32px
        10: '2.5rem',   // 40px
        12: '3rem',     // 48px
        16: '4rem',     // 64px
        20: '5rem',     // 80px
        24: '6rem',     // 96px
      },
      borderRadius: {
        none: '0',
        sm: '0.25rem',    // 4px
        base: '0.5rem',   // 8px
        md: '0.75rem',    // 12px
        lg: '1rem',       // 16px
        xl: '1.5rem',     // 24px
        '2xl': '2rem',    // 32px
        full: '9999px',
      },
      boxShadow: {
        sm: '0 2px 6px rgba(23, 35, 47, 0.05)',
        base: '0 4px 12px rgba(23, 35, 47, 0.06)',
        md: '0 10px 24px rgba(23, 35, 47, 0.08)',
        lg: '0 16px 36px rgba(23, 35, 47, 0.10)',
        xl: '0 24px 48px rgba(23, 35, 47, 0.13)',
      },
      transitionDuration: {
        150: '150ms',
        200: '200ms',
        300: '300ms',
      },
      transitionTimingFunction: {
        'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
