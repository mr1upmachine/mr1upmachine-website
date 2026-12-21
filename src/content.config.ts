import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const recipe = defineCollection({
  // Load Markdown and MDX files in the `src/content/recipes/` directory.
  loader: glob({ base: './src/content/recipes', pattern: '**/*.{md,mdx}' }),
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    description: z.string(),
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
