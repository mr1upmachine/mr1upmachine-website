import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { withoutPlaceholder } from './lib/recipe';

const recipe = defineCollection({
  // Load Markdown and MDX files in the `src/content/recipes/` directory.
  loader: glob({ base: './src/content/recipes', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    // Filler counts as not having one, so it isn't shown anywhere
    description: z.string().transform(withoutPlaceholder),
    author: z.string().optional(),
    authorType: z.enum(['Person', 'Organization']).default('Person'),
    // Transform string to Date object
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    suitableForDiet: z
      .enum([
        'DiabeticDiet',
        'GlutenFreeDiet',
        'HalalDiet',
        'HinduDiet',
        'KosherDiet',
        'LowCalorieDiet',
        'LowFatDiet',
        'LowLactoseDiet',
        'LowSaltDiet',
        'VeganDiet',
        'VegetarianDiet',
      ])
      .optional(),
  }),
});

export const collections = { recipe };
