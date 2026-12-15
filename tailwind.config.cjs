/** @type {import('tailwindcss').Config} */

// Radii shared by both themes: soft tiles, pill buttons and badges.
const shape = {
	"--rounded-box": "1rem",
	"--rounded-btn": "9999px",
	"--rounded-badge": "9999px",
	"--animation-btn": "0.2s",
	"--btn-focus-scale": "0.98",
	"--border-btn": "1px",
	"--tab-radius": "0.75rem",
};

module.exports = {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			fontFamily: {
				// Both families are self-hosted through @fontsource (imported in src/styles/global.css).
				sans: ['"Nunito Sans Variable"', '"Nunito Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Helvetica', 'Arial', 'sans-serif'],
				display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', '"Times New Roman"', 'serif'],
			},
			boxShadow: {
				// Brown-tinted shadows. The color comes from --cafe-shadow in global.css.
				warm: '0 1px 2px rgb(var(--cafe-shadow) / 0.06), 0 6px 16px -8px rgb(var(--cafe-shadow) / 0.16)',
				'warm-lg': '0 2px 4px rgb(var(--cafe-shadow) / 0.07), 0 16px 32px -12px rgb(var(--cafe-shadow) / 0.26)',
			},
		},
	},
	plugins: [require("@tailwindcss/typography"),require("daisyui")],
	daisyui: {
		// Two custom themes with a warm cafe mood: "cafe" (light) and "cafe-night"
		// (dark). The names are also set in src/config.ts.
		themes: [
			{
				cafe: {
					"color-scheme": "light",
					"base-100": "#FAF4EA", // warm cream
					"base-200": "#F3E9D8",
					"base-300": "#E6D7BE",
					"base-content": "#33241B", // espresso
					primary: "#9A4F16", // roasted caramel
					"primary-content": "#FFF8EC",
					secondary: "#667355", // sage, darkened a little so cream badge text passes AA
					"secondary-content": "#FFF8EC",
					accent: "#B5533C", // terracotta
					"accent-content": "#FFF8EC",
					neutral: "#4A372B",
					"neutral-content": "#FFF8EC",
					info: "#3B6E8F",
					"info-content": "#FFF8EC",
					success: "#4F7340",
					"success-content": "#FFF8EC",
					warning: "#E0A030",
					"warning-content": "#33241B",
					error: "#A93A2B",
					"error-content": "#FFF8EC",
					...shape,
				},
			},
			{
				"cafe-night": {
					"color-scheme": "dark",
					"base-100": "#1E1612", // dark roast
					"base-200": "#271C17",
					"base-300": "#35271F",
					"base-content": "#F1E6D6", // warm cream
					primary: "#E0A96D", // caramel
					"primary-content": "#1E1612",
					secondary: "#A3B18A",
					"secondary-content": "#1E1612",
					accent: "#E07A5F",
					"accent-content": "#1E1612",
					neutral: "#3F2E25",
					"neutral-content": "#F1E6D6",
					info: "#8FB8D0",
					"info-content": "#1E1612",
					success: "#A3B18A",
					"success-content": "#1E1612",
					warning: "#E9B44C",
					"warning-content": "#1E1612",
					error: "#E5735C",
					"error-content": "#1E1612",
					...shape,
				},
			},
		],
		darkTheme: "cafe-night", // used when the visitor's system is set to dark and no choice is stored
		logs: false,
	  }
}
