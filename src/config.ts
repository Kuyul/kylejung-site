// Global site data. Import it from anywhere in the site.

export const SITE_TITLE = 'Kyle Jung';
export const SITE_DESCRIPTION =
  'Kyle Jung builds AI systems for document-heavy enterprise work and runs AWS platforms and their security.';
export const AUTHOR = 'Kyle Jung';
export const SITE_LANGUAGE = 'en';

// Sidebar profile picture. The file lives in public/. To use a real photo,
// put a square image in public/ (for example public/profile.webp) and change
// this path. The picture is shown in a circle.
export const PROFILE_IMAGE = '/profile.svg';

// Contact details. Leave a value empty to hide it.
// The sidebar icons and the Contact page render only the non-empty values.
// With both empty, the Contact page says "Contact details coming soon."
export const CONTACT_EMAIL = '';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/kyle-jjj/';

// false: the file name of a post is its URL (my-post.md -> /writing/my-post/).
export const GENERATE_SLUG_FROM_TITLE = false;
export const TRANSITION_API = true;

// daisyUI theme names, defined in tailwind.config.cjs.
export const LIGHT_THEME = 'cafe';
export const DARK_THEME = 'cafe-night';
