import type { Config } from 'tailwindcss'

export default {
	content: [
		'./app/**/*.{js,ts,jsx,tsx,mdx}',
		'./components/**/*.{js,ts,jsx,tsx,mdx}'
	],
	theme: {
		extend: {
			colors: {
				leaf: {
					50: '#f3faf5',
					100: '#e6f4ea',
					200: '#c1e6cc',
					300: '#97d6aa',
					400: '#6cc687',
					500: '#43b565',
					600: '#33934f',
					700: '#25713b',
					800: '#184f27',
					900: '#0c2d15'
				}
			}
		}
	},
	plugins: []
} satisfies Config


