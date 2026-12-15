const themes = require("daisyui/src/theming/themes");

/** @type {import('tailwindcss').Config} */
module.exports = {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {},
	},
	plugins: [require("@tailwindcss/typography"),require("daisyui")],
	daisyui: {
		// Two themes: daisyUI "corporate" (light) and "business" (dark), with the
		// primary color replaced by deep cobalt. The names are also set in src/config.ts.
		themes: [
			{
				corporate: {
					...themes["corporate"],
					primary: "#1f3fd6",
					"primary-content": "#ffffff",
				},
			},
			{
				business: {
					...themes["business"],
					// Deep cobalt is too dark to read as text on a dark background,
					// so the dark theme uses a lighter tint of the same hue.
					primary: "#7f96ff",
					"primary-content": "#0b1238",
				},
			},
		],
		darkTheme: "business", // used when the visitor's system is set to dark and no choice is stored
		logs: false,
	  }
}
