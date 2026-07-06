import { TCommonSchema } from '@/types/common/common.schema';

export const cmsStatusValues = ['Active', 'Inactive'] as const;

export type TCmsModel = {
  IListQuery: {
    page: number;
    limit?: number;
    search?: string;
    status?: string;
  };
  IListItem: {
    _id: string;
    url?: string;
    enableIndexing?: boolean;
    pageKey: string;
    slug: string;
    title: string;
    shortDescription: string;
    pageType: string;
    status: string;
    createdAt: string;
    updatedAt: string;
  };
  IMedia: {
    bannerImage: string;
    bannerImageAlt: string;
    featuredImage: string;
    featuredImageAlt: string;
  };
  ISeo: {
    h1Title: string;
    metaTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    robotsIndex: boolean;
    robotsFollow: boolean;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    ogImageAlt: string;
    ogUrl: string;
    ogType: string;
    schemaJsonLd: string;
  };
  IDetail: TCmsModel['IListItem'] & {
    description: string;
    media: TCmsModel['IMedia'];
    seo: TCmsModel['ISeo'];
  };
  IListResponseData: {
    meta: TCommonSchema['BaseMetaResponse'];
    docs: TCmsModel['IListItem'][];
  };
  IUpdatePayload: {
    slug: string;
    data: FormData;
  };
  IGetListResponse: TCommonSchema['BaseApiResponse'] & {
    data: TCmsModel['IListResponseData'];
  };
  IGetBySlugResponse: TCommonSchema['BaseApiResponse'] & {
    data: TCmsModel['IDetail'];
  };
  IUpdateBySlugResponse: TCommonSchema['BaseApiResponse'] & {
    data: TCmsModel['IDetail'];
  };
};

