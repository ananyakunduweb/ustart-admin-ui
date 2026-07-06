import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { CmsQueryEnum } from './key';
import { TCmsModel } from './schema';

import axiosInstance from '@/api/axiosInstance/axiosInstance';
import { endpoints } from '@/api/endpoints/endpoints';

const normalizeStatus = (status?: string) => {
  if (!status) return undefined;

  const normalized = status.trim().toLowerCase();

  if (normalized === 'active') return 'Active';
  if (normalized === 'inactive') return 'Inactive';

  return status;
};

export const useGetCmsList = (payload: TCmsModel['IListQuery']) => {
  return useQuery<TCmsModel['IGetListResponse'], Error>({
    queryKey: [CmsQueryEnum.CmsList, JSON.stringify(payload)],
    queryFn: async () => {
      const res = await axiosInstance.post<TCmsModel['IGetListResponse']>(endpoints.cms.list, {
        page: payload.page,
        limit: payload.limit,
        search: payload.search || undefined,
        status: normalizeStatus(payload.status),
      });

      return res?.data;
    },
  });
};

export const useGetCmsBySlug = (slug?: string) => {
  return useQuery<TCmsModel['IGetBySlugResponse'], Error>({
    queryKey: [CmsQueryEnum.CmsDetailBySlug, slug],
    queryFn: async () => {
      if (!slug) {
        throw new Error('Slug is required');
      }

      const res = await axiosInstance.get<TCmsModel['IGetBySlugResponse']>(
        endpoints.cms.bySlug(slug),
      );

      return res?.data;
    },
    enabled: Boolean(slug),
    retry: false,
  });
};

export const useUpdateCmsBySlug = () => {
  const queryClient = useQueryClient();

  return useMutation<TCmsModel['IUpdateBySlugResponse'], Error, TCmsModel['IUpdatePayload']>({
    mutationKey: [CmsQueryEnum.CmsUpdateBySlug],
    mutationFn: async ({ slug, data }) => {
      const res = await axiosInstance.patch<TCmsModel['IUpdateBySlugResponse']>(
        endpoints.cms.bySlug(slug),
        data,
      );

      return res?.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [CmsQueryEnum.CmsList] });
      queryClient.invalidateQueries({
        queryKey: [CmsQueryEnum.CmsDetailBySlug, variables.slug],
      });
    },
  });
};

export const cmsService = {
  useGetCmsList,
  useGetCmsBySlug,
  useUpdateCmsBySlug,
};

