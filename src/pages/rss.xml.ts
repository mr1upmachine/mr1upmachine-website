import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export async function GET({ site, url }: APIContext) {
  const recipes = await getCollection('recipe');
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: site ?? url.origin,
    items: recipes.map(({ data, id }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.pubDate,
      link: `/recipes/${id}/`,
    })),
  });
}
