// Languages of the site. English lives at the root (/work/...), Korean under /ko/ (/ko/work/...).
// Page copy is in the other files of this folder; case studies are in src/content/work/ (English)
// and src/content/work-ko/ (Korean, same file names).

import { SITE_TITLE } from '../config';

export type Lang = 'en' | 'ko';

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ko', label: '한국어' },
];

// localePath('ko', '/work/') -> '/ko/work/'. `path` is the English path, starting with '/'.
export function localePath(lang: Lang, path: string): string {
  return lang === 'ko' ? `/ko${path}` : path;
}

// hreflang entries for a page that exists in both languages. `path` is the English path.
export function alternatesFor(path: string) {
  return [
    { hreflang: 'en', href: path },
    { hreflang: 'ko', href: `/ko${path}` },
    { hreflang: 'x-default', href: path },
  ];
}

// Labels that appear on every page: menu, sidebar, header and shared components.
export const ui = {
  en: {
    // The owner's name as shown in the sidebar, the header and page titles.
    siteName: SITE_TITLE,
    menu: {
      home: 'Home',
      work: 'Work',
      cv: 'CV',
      consulting: 'Book a consultation',
      contact: 'Contact',
    },
    languageSwitch: 'Language',
    openMenu: 'Open menu',
    email: 'Email',
    themeToggle: 'Switch between light and dark theme',
    themeToggleTitle: 'Light / dark',
    draft: 'Draft',
    areas: { AI: 'AI', Cloud: 'Cloud' },
  },
  ko: {
    siteName: '정구열',
    menu: {
      home: '홈',
      work: '프로젝트',
      cv: '이력',
      consulting: '컨설팅 문의',
      contact: '연락처',
    },
    languageSwitch: '언어',
    openMenu: '메뉴 열기',
    email: '이메일',
    themeToggle: '라이트·다크 테마 전환',
    themeToggleTitle: '라이트 / 다크',
    draft: '초안',
    areas: { AI: 'AI', Cloud: '클라우드' },
  },
} as const;
