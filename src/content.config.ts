import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const downloads = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/downloads' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      category: z.enum(['template', 'module', 'model']),
      // Path to the plain download (just the template/model itself),
      // relative to `public/`, e.g.
      // "/downloads/templates/project_templates/evanalyzer/coloc_2_channel.evatemplate".
      file: z.string(),
      fileSize: z.string().optional(),
      // Optional second download: a .zip bundling the same file together
      // with example images, for people who want sample data to try it on.
      bundleFile: z.string().optional(),
      bundleSize: z.string().optional(),
      // Preview thumbnails shown on the card - independent of `bundleFile`.
      images: z.array(image()).optional(),
      tags: z.array(z.string()).optional(),
    }),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    // `commands`: the command types (the app's TYPE names) a command page
    // describes, set in the front matter of the manual's command pages.
    schema: docsSchema({ extend: z.object({ commands: z.array(z.string()).optional() }) }),
  }),
  downloads,
};
