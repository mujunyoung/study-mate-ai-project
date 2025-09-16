import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class', 'class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
        container: {
                center: true,
                padding: '2rem',
                screens: {
                        '2xl': '1400px'
                }
        },
        extend: {
                colors: {
                        border: 'hsl(var(--border))',
                        input: 'hsl(var(--input))',
                        ring: 'hsl(var(--ring))',
                        background: 'hsl(var(--background))',
                        foreground: 'hsl(var(--foreground))',
                        gold: {
                                '50': '#fffef7',
                                '100': '#fffbeb',
                                '200': '#fff5cc',
                                '300': '#ffeb99',
                                '400': '#ffd84d',
                                '500': '#ffc107',
                                '600': '#d4a017',
                                '700': '#b8860b',
                                '800': '#9a6e09',
                                '900': '#7d5708'
                        },
                        'luxury-black': {
                                '50': '#fafafa',
                                '100': '#f5f5f5',
                                '200': '#e5e5e5',
                                '300': '#d4d4d4',
                                '400': '#a3a3a3',
                                '500': '#737373',
                                '600': '#525252',
                                '700': '#404040',
                                '800': '#262626',
                                '900': '#171717',
                                '950': '#0a0a0a'
                        },
                        'primary-pink': {
                                '500': '#ec4899'
                        },
                        'secondary-orange': {
                                '500': '#f97316'
                        },
                        'accent-yellow': {
                                '500': '#eab308'
                        },
                        primary: {
                                '50': '#fffef7',
                                '100': '#fffbeb',
                                '200': '#fff5cc',
                                '300': '#ffeb99',
                                '400': '#ffd84d',
                                '500': '#ffc107',
                                '600': '#d4a017',
                                '700': '#b8860b',
                                '800': '#9a6e09',
                                '900': '#7d5708',
                                '950': '#614306',
                                DEFAULT: '#ffc107',
                                foreground: '#ffffff'
                        },
                        secondary: {
                                '50': '#fafafa',
                                '100': '#f5f5f5',
                                '200': '#e5e5e5',
                                '300': '#d4d4d4',
                                '400': '#a3a3a3',
                                '500': '#737373',
                                '600': '#525252',
                                '700': '#404040',
                                '800': '#262626',
                                '900': '#171717',
                                '950': '#0a0a0a',
                                DEFAULT: '#737373',
                                foreground: '#ffffff'
                        },
                        success: {
                                '50': '#f0fdf4',
                                '100': '#dcfce7',
                                '200': '#bbf7d0',
                                '300': '#86efac',
                                '400': '#4ade80',
                                '500': '#22c55e',
                                '600': '#16a34a',
                                '700': '#15803d',
                                '800': '#166534',
                                '900': '#14532d',
                                '950': '#052e16',
                                DEFAULT: '#22c55e',
                                foreground: '#ffffff'
                        },
                        accent: {
                                '50': '#fffef7',
                                '100': '#fffbeb',
                                '200': '#fff5cc',
                                '300': '#ffeb99',
                                '400': '#ffd84d',
                                '500': '#ffc107',
                                '600': '#d4a017',
                                '700': '#b8860b',
                                '800': '#9a6e09',
                                '900': '#7d5708',
                                '950': '#614306',
                                DEFAULT: '#ffc107',
                                foreground: '#000000'
                        },
                        warning: {
                                '50': '#fefce8',
                                '100': '#fef9c3',
                                '200': '#fef08a',
                                '300': '#fde047',
                                '400': '#facc15',
                                '500': '#eab308',
                                '600': '#ca8a04',
                                '700': '#a16207',
                                '800': '#854d0e',
                                '900': '#713f12',
                                '950': '#422006',
                                DEFAULT: '#eab308',
                                foreground: '#ffffff'
                        },
                        destructive: {
                                '50': '#fef2f2',
                                '100': '#fee2e2',
                                '200': '#fecaca',
                                '300': '#fca5a5',
                                '400': '#f87171',
                                '500': '#ef4444',
                                '600': '#dc2626',
                                '700': '#b91c1c',
                                '800': '#991b1b',
                                '900': '#7f1d1d',
                                '950': '#450a0a',
                                DEFAULT: '#ef4444',
                                foreground: '#ffffff'
                        },
                        muted: {
                                '50': '#f8fafc',
                                '100': '#f1f5f9',
                                '200': '#e2e8f0',
                                '300': '#cbd5e1',
                                '400': '#94a3b8',
                                '500': '#64748b',
                                '600': '#475569',
                                '700': '#334155',
                                '800': '#1e293b',
                                '900': '#0f172a',
                                '950': '#020617',
                                DEFAULT: '#64748b',
                                foreground: '#64748b'
                        },
                        dark: {
                                '50': '#f8fafc',
                                '100': '#f1f5f9',
                                '200': '#e2e8f0',
                                '300': '#cbd5e1',
                                '400': '#94a3b8',
                                '500': '#64748b',
                                '600': '#475569',
                                '700': '#334155',
                                '800': '#1e293b',
                                '900': '#0f172a',
                                '950': '#020617',
                                DEFAULT: '#0f172a'
                        },
                        popover: {
                                DEFAULT: 'hsl(var(--popover))',
                                foreground: 'hsl(var(--popover-foreground))'
                        },
                        card: {
                                DEFAULT: 'hsl(var(--card))',
                                foreground: 'hsl(var(--card-foreground))'
                        }
                },
                backgroundImage: {
                        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
                        'gradient-primary': 'linear-gradient(135deg, #ffc107 0%, #d4a017 100%)',
                        'gradient-luxury': 'linear-gradient(135deg, #171717 0%, #262626 50%, #ffc107 100%)',
                        'gradient-gold': 'linear-gradient(135deg, #ffc107 0%, #ffeb99 50%, #ffc107 100%)',
                        'gradient-success': 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
                        'gradient-warning': 'linear-gradient(135deg, #fcb69f 0%, #ffecd2 100%)',
                        'gradient-danger': 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
                        'gradient-info': 'linear-gradient(135deg, #667eea 0%, #66a6ff 100%)',
                        'gradient-dark': 'linear-gradient(135deg, #232526 0%, #414345 100%)',
                        'gradient-mesh': 'linear-gradient(45deg, #ffc107 0%, #d4a017 50%, #b8860b 100%)'
                },
                borderRadius: {
                        lg: 'var(--radius)',
                        md: 'calc(var(--radius) - 2px)',
                        sm: 'calc(var(--radius) - 4px)'
                },
                keyframes: {
                        'accordion-down': {
                                from: {
                                        height: '0'
                                },
                                to: {
                                        height: 'var(--radix-accordion-content-height)'
                                }
                        },
                        'accordion-up': {
                                from: {
                                        height: 'var(--radix-accordion-content-height)'
                                },
                                to: {
                                        height: '0'
                                }
                        },
                        'fade-in': {
                                '0%': {
                                        opacity: '0'
                                },
                                '100%': {
                                        opacity: '1'
                                }
                        },
                        'fade-out': {
                                from: {
                                        opacity: '1'
                                },
                                to: {
                                        opacity: '0'
                                }
                        },
                        'slide-in': {
                                from: {
                                        transform: 'translateX(-100%)'
                                },
                                to: {
                                        transform: 'translateX(0)'
                                }
                        },
                        'slide-out': {
                                from: {
                                        transform: 'translateX(0)'
                                },
                                to: {
                                        transform: 'translateX(-100%)'
                                }
                        },
                        'slide-up': {
                                '0%': {
                                        transform: 'translateY(10px)',
                                        opacity: '0'
                                },
                                '100%': {
                                        transform: 'translateY(0)',
                                        opacity: '1'
                                }
                        },
                        'bounce-gentle': {
                                '0%, 100%': {
                                        transform: 'translateY(0)'
                                },
                                '50%': {
                                        transform: 'translateY(-10px)'
                                }
                        },
                        shimmer: {
                                '100%': {
                                        transform: 'translateX(100%)'
                                }
                        },
                        pulse: {
                                '0%, 100%': {
                                        opacity: '1'
                                },
                                '50%': {
                                        opacity: '0.5'
                                }
                        },
                        'gold-shimmer': {
                                '0%': {
                                        backgroundPosition: '-200% center'
                                },
                                '100%': {
                                        backgroundPosition: '200% center'
                                }
                        }
                },
                animation: {
                        'accordion-down': 'accordion-down 0.2s ease-out',
                        'accordion-up': 'accordion-up 0.2s ease-out',
                        'fade-in': 'fade-in 0.5s ease-in-out',
                        'fade-out': 'fade-out 0.3s ease-in-out',
                        'slide-in': 'slide-in 0.3s ease-out',
                        'slide-out': 'slide-out 0.3s ease-out',
                        'slide-up': 'slide-up 0.3s ease-out',
                        'bounce-gentle': 'bounce-gentle 2s infinite',
                        shimmer: 'shimmer 2s infinite',
                        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                        'gold-shimmer': 'gold-shimmer 3s linear infinite'
                },
                boxShadow: {
                        glow: '0 0 20px rgba(255, 193, 7, 0.5)',
                        'glow-primary': '0 0 20px rgba(255, 193, 7, 0.6)',
                        'glow-gold': '0 0 30px rgba(255, 193, 7, 0.8)',
                        'glow-success': '0 0 20px rgba(34, 197, 94, 0.6)',
                        'glow-accent': '0 0 20px rgba(255, 193, 7, 0.6)',
                        'inner-glow': 'inset 0 0 20px rgba(255, 193, 7, 0.3)',
                        luxury: '0 10px 40px rgba(0, 0, 0, 0.15)',
                        'luxury-lg': '0 20px 60px rgba(0, 0, 0, 0.25)'
                }
        }
  },
  plugins: [require("tailwindcss-animate")],
}

export default config