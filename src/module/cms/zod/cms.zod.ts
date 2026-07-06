import * as z from 'zod';

import { cmsStatusValues } from '@/api/hooks/cms/schema';

const richTextSchema = z
  .string()
  .trim()
  .min(1, 'Description is required')
  .refine((value) => value.replace(/<[^>]*>/g, '').trim().length > 0, {
    message: 'Description is required',
  });

const optionalTextField = z.string().trim();

export const cmsFormSchema = z.object({
  slug: z.string().trim().min(1, 'Slug is required'),
  url: optionalTextField,
  enableIndexing: z.boolean(),
  pageKey: z.string().trim().min(1, 'Page key is required'),
  title: z.string().trim().min(1, 'Title is required'),
  shortDescription: z.string().trim().min(1, 'Short description is required'),
  description: richTextSchema,
  pageType: optionalTextField,
  status: z.enum(cmsStatusValues),
  media: z.object({
    bannerImage: optionalTextField,
    bannerImageAlt: optionalTextField,
    featuredImage: optionalTextField,
    featuredImageAlt: optionalTextField,
  }),
  seo: z.object({
    h1Title: optionalTextField,
    metaTitle: optionalTextField,
    metaDescription: optionalTextField,
    canonicalUrl: optionalTextField,
    robotsIndex: z.boolean(),
    robotsFollow: z.boolean(),
    ogTitle: optionalTextField,
    ogDescription: optionalTextField,
    ogImage: optionalTextField,
    ogImageAlt: optionalTextField,
    ogUrl: optionalTextField,
    ogType: optionalTextField,
    schemaJsonLd: optionalTextField,
  }),
});

export type TCmsFormValues = z.infer<typeof cmsFormSchema>;

