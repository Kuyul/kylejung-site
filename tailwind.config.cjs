/** @type {import('tailwindcss').Config} */

// Radii shared by both themes: small, squared-off corners. No pills.
const shape = {
	"--rounded-box": "0.5rem",
	"--rounded-btn": "0.375rem",
	"--rounded-badge": "0.375rem",
	"--animation-btn": "0.2s",
	"--btn-focus-scale": "0.98",
	"--border-btn": "1px",
	"--tab-radius": "0.375rem",
};

module.exports = {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			fontFamily: {
				// Both families are self-hosted through @fontsource (imported in src/styles/global.css).
				sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Helvetica', 'Arial', 'sans-serif'],
				display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', '"Times New Roman"', 'serif'],
			},
		},
	},
	plugins: [require("@tailwindcss/typography"),require("daisyui")],
	daisyui: {
		// Two custom themes with a corporate cafe mood: "cafe" (light) and
		// "cafe-night" (dark). Cool neutrals, a slate-teal primary, and coffee
		// brown as a quiet accent. The names are also set in src/config.ts.
		themes: [
			{
				cafe: {
					"color-scheme": "light",
					"base-100": "#FAFAF7",
					"base-200": "#F1F1EC",
					"base-300": "#DFDED6",
					"base-content": "#1F2326", // charcoal
					primary: "#24465A", // deep slate-teal: links, buttons, active nav
					"primary-content": "#FFFFFF",
					secondary: "#51606B", // slate
					"secondary-content": "#FFFFFF",
					accent: "#8A5A3B", // coffee: cup icon, wordmark line, figures, metric badges
					"accent-content": "#FFFFFF",
					neutral: "#2B3035",
					"neutral-content": "#FAFAF7",
					info: "#2F6382",
					"info-content": "#FFFFFF",
					success: "#3F6B52",
					"success-content": "#FFFFFF",
					warning: "#C99A3C",
					"warning-content": "#1F2326",
					error: "#A2423A",
					"error-content": "#FFFFFF",
					...shape,
				},
			},
			{
				"cafe-night": {
					"color-scheme": "dark",
					"base-100": "#15181B",
					"base-200": "#1C2024",
					"base-300": "#2B3036",
					"base-content": "#ECEAE4",
					primary: "#8FB7CC",
					"primary-content": "#15181B",
					secondary: "#9AA7B1",
					"secondary-content": "#15181B",
					accent: "#C9A27E",
					"accent-content": "#15181B",
					neutral: "#2B3036",
					"neutral-content": "#ECEAE4",
					info: "#86AFC9",
					"info-content": "#15181B",
					success: "#8DB59A",
					"success-content": "#15181B",
					warning: "#D9B15E",
					"warning-content": "#15181B",
					error: "#E08A7E",
					"error-content": "#15181B",
					...shape,
				},
			},
		],
		darkTheme: "cafe-night", // used when the visitor's system is set to dark and no choice is stored
		logs: false,
	  }
}
