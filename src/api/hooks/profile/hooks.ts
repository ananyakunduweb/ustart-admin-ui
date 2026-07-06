import { useMutation, useQuery, UseMutationResult } from '@tanstack/react-query';

import { TUseMutationOptions } from '../common/common';

import { ProfileQueryEnum } from './key';
import { TProfileSchema } from './schema';

import axiosInstance from '@/api/axiosInstance/axiosInstance';
import { endpoints } from '@/api/endpoints/endpoints';

export type TUseProfileChangeMutation = (
  options?: TUseMutationOptions<
    TProfileSchema['IProfileUpdateResponse'],
    Error,
    TProfileSchema['IProfileUpdatePayload']
  >,
) => UseMutationResult<
  TProfileSchema['IProfileUpdateResponse'],
  Error,
  TProfileSchema['IProfileUpdatePayload']
>;

export const useProfileChange: TUseProfileChangeMutation = () => {
  return useMutation<
    TProfileSchema['IProfileUpdateResponse'],
    Error,
    TProfileSchema['IProfileUpdatePayload']
  >({
    mutationKey: [ProfileQueryEnum.Update],
    mutationFn: async (payload) => {
      const res = await axiosInstance.patch(endpoints.auth.profileDetails, payload);
      return res?.data;
    },
  });
};

export type TUsePasswordChangeMutation = (
  options?: TUseMutationOptions<
    TProfileSchema['IPasswordUpdateResponse'],
    Error,
    TProfileSchema['IPasswordChangePayload']
  >,
) => UseMutationResult<
  TProfileSchema['IPasswordUpdateResponse'],
  Error,
  TProfileSchema['IPasswordChangePayload']
>;
export const useChangePassHook: TUsePasswordChangeMutation = () => {
  return useMutation<
    TProfileSchema['IPasswordUpdateResponse'],
    Error,
    TProfileSchema['IPasswordChangePayload']
  >({
    mutationKey: [ProfileQueryEnum.ChangePassword],
    mutationFn: async (payload) => {
      const res = await axiosInstance.patch(endpoints.auth.changePassword, payload);
      return res?.data;
    },
  });
};

export const fetchUserDetails = async () => {
  const res = await axiosInstance.get<TProfileSchema['IProfileDetailsResponse']>(
    endpoints.auth.profileDetails,
  );

  return res?.data;
};

export const useProfileDetails = () => {
  return useQuery({
    queryKey: [ProfileQueryEnum.Details],
    queryFn: fetchUserDetails,
    refetchOnWindowFocus: false,
  });
};

export const profileService = {
  useProfileChange,
  useProfileDetails,
  useChangePassHook,
};
