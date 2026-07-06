import { TCmsModel } from '@/api/hooks/cms/schema';

export const CMS_EMPTY_MEDIA: TCmsModel['IMedia'] = {
  bannerImage: '',
  bannerImageAlt: '',
  featuredImage: '',
  featuredImageAlt: '',
};

export const CMS_EMPTY_SEO: TCmsModel['ISeo'] = {
  h1Title: '',
  metaTitle: '',
  metaDescription: '',
  canonicalUrl: '',
  robotsIndex: true,
  robotsFollow: true,
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  ogImageAlt: '',
  ogUrl: '',
  ogType: '',
  schemaJsonLd: '',
};

