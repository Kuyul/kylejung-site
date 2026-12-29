import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";

// Authoring notes written as HTML comments in the Markdown source (for example
// "Client anonymized pending permission to name.") stay in the source file and
// are left out of the published page.
function remarkStripComments() {
  const strip = (node) => {
    if (!node.children) return;
    node.children = node.children.filter(
      (child) => !(child.type === 'html' && /^\s*<!--[\s\S]*-->\s*$/.test(child.value))
    );
    node.children.forEach(strip);
  };
  return strip;
}

// https://astro.build/config
export default defineConfig({
  // Canonical URLs, the sitemap, robots.txt and the RSS feed are built from this value.
  site: 'https://kylejungai.com',
  integrations: [mdx(), sitemap(), tailwind()],
  markdown: {
    remarkPlugins: [remarkStripComments],
  },
});
