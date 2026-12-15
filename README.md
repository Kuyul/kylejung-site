# kylejung-site

Kyle Jung's personal site. Built on the [Astrofy](https://github.com/manuelernestog/astrofy) template
(Astro, TailwindCSS, daisyUI; MIT license, see `LICENSE`).

## Run

```sh
pnpm install     # the template ships a pnpm lockfile; npm install also works
npm run dev      # http://localhost:4321, drafts visible with a "Draft" badge
npm run build    # production build in dist/, drafts left out
npm run preview  # serve dist/
```

Astro telemetry is turned off in every script (`ASTRO_TELEMETRY_DISABLED=1`).
The built site makes no third-party requests: fonts are the system font stack and icons are inline SVG.

## Placeholders to fill in

| What | Where | Now |
| --- | --- | --- |
| Domain | `site` in `astro.config.mjs` | `https://kyle.cafe` |
| Email | `CONTACT_EMAIL` in `src/config.ts` | empty |
| LinkedIn | `LINKEDIN_URL` in `src/config.ts` | empty |
| Profile photo | `PROFILE_IMAGE` in `src/config.ts` | `/profile.svg`, a "KJ" monogram |

### Profile photo

The sidebar picture is `public/profile.svg`. To use a real photo, put a square image in `public/`
(for example `public/profile.webp`, 300 x 300 or larger) and set `PROFILE_IMAGE = '/profile.webp'`
in `src/config.ts`. It is shown in a circle. `public/favicon.svg` is a separate file.

### Contact

`CONTACT_EMAIL` and `LINKEDIN_URL` in `src/config.ts` feed both the sidebar icons and the Contact
page. Only non-empty values are shown. With both empty the sidebar shows no contact icons and the
Contact page says "Contact details coming soon."

## Content

- **Home**: `src/pages/index.astro`. The four figures are listed at the top of the file; each one is
  tied to a case study and disappears if that case study is a draft.
- **Work**: one Markdown file per case study in `src/content/work/`. Frontmatter: `title`, `summary`,
  `role`, `period` (optional), `stack`, `metric` and `metricLabel` (optional), `order` (sort order),
  `draft`. The file name is the URL: `my-case.md` becomes `/work/my-case/`.
  HTML comments in the Markdown are authoring notes and are not published.
- **Writing**: one Markdown file per post in `src/content/writing/`. Copy `_template.md`, rename it
  without the underscore and set `draft: false` to publish. The RSS feed is `/rss.xml`.
- **CV**: `src/pages/cv.astro`.
- **Contact**: `src/pages/contact.astro`.

### Drafts

`draft: true` on a case study or a post shows it in `npm run dev` with a "Draft" badge and leaves it
out of the production build, the sitemap and the RSS feed. The filter is in `src/lib/content.ts`.

## Turning on consulting

The consulting offer (AWS Access & Exposure Audit) is written but switched off.

1. Rename `src/pages/_services.astro` to `src/pages/services.astro`. Astro ignores page files whose
   name starts with `_`, so the rename is what publishes `/services/`.
2. In `src/components/SideBarMenu.astro`, uncomment the `services` line in the `items` list.
3. Fill in `CONTACT_EMAIL` or `LINKEDIN_URL` in `src/config.ts`, because the page ends with a
   Contact button.
4. Run `npm run build` and check `/services/`.

## Theme

Two daisyUI themes, set in `tailwind.config.cjs` and named in `src/config.ts`: `cafe` (light) and
`cafe-night` (dark), a corporate cafe palette: cool neutrals and charcoal with a slate-teal primary
for links, buttons and the active menu item (`#24465A` in the light theme, `#8FB7CC` in the dark
theme), and coffee brown as a quiet accent for the cup icon, the wordmark line and the figures
(`#8A5A3B` light, `#C9A27E` dark). Headings use Fraunces and body text uses Inter, both self-hosted
through `@fontsource`. Corners are small (0.5rem cards, 0.375rem buttons and badges) and cards use a
thin border in place of a shadow. The shared card and menu-board styles are in
`src/styles/global.css`. The site follows the
visitor's system setting until they use the light/dark button (bottom of the sidebar, or the top bar
on small screens); the choice is stored in the browser's localStorage.
