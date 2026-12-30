// Global site data. Import it from anywhere in the site.

export const SITE_TITLE = 'Kyle Jung';
// The site's address is `site` in astro.config.mjs (https://kylejungai.com).
export const SITE_DESCRIPTION =
  'Kyle Jung builds AI systems and the cloud platforms they run on, with security designed in. Case studies, CV and writing.';
export const AUTHOR = 'Kyle Jung';
export const SITE_LANGUAGE = 'en';

// Sidebar profile picture. The file lives in public/. To use a real photo,
// put a square image in public/ (for example public/profile.webp) and change
// this path. The picture is shown in a circle.
export const PROFILE_IMAGE = '/profile.jpg';

// Contact details. Leave a value empty to hide it.
// The sidebar icons and the Contact page render only the non-empty values.
// With both empty, the Contact page says "Contact details coming soon."
export const CONTACT_EMAIL = "kylejung92@gmail.com";
export const LINKEDIN_URL = 'https://www.linkedin.com/in/kyle-jjj/';

// Agent Sandbox early-access sign-up. While this is empty, the landing page shows a
// neutral "being connected" panel instead of the form. Set it to the POST URL of a
// form service (the form posts email, use_case, worry, lang).
export const WAITLIST_FORM_ACTION = '';

// Visitor statistics with GoatCounter (cookie-free). Set this to the site code
// chosen at sign-up: for https://example.goatcounter.com the code is 'example'.
// While it is empty, no tracking script is added to any page.
export const GOATCOUNTER_CODE = 'kylejungai';

// false: the file name of a post is its URL (my-post.md -> /writing/my-post/).
export const GENERATE_SLUG_FROM_TITLE = false;
export const TRANSITION_API = true;

// daisyUI theme names, defined in tailwind.config.cjs.
export const LIGHT_THEME = 'cafe';
export const DARK_THEME = 'cafe-night';
