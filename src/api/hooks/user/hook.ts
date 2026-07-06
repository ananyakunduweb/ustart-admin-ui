import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { UserQueryEnum } from './key';
import { TUserFrontEndModel, TUserModel } from './schema';

import axiosInstance from '@/api/axiosInstance/axiosInstance';
import { endpoints } from '@/api/endpoints/endpoints';
import { TCommonSchema } from '@/types/common/common.schema';

const normalizeStatus = (status?: string) => {
  if (!status) return undefined;

  const normalized = status.trim().toLowerCase();

  if (normalized === 'active') return 'Active';
  if (normalized === 'inactive') return 'Inactive';

  return status;
};

export const useGetAllUsers = (payload: TUserModel['IUserGetAllPayload']) => {
  return useQuery<TUserModel['getAllUserSuccessResponse'], Error>({
    queryKey: [UserQueryEnum.UserAll, JSON.stringify(payload)],
    queryFn: async () => {
      const requestPayload = {
        ...payload,
        status: normalizeStatus(payload.status),
      };

      const res = await axiosInstance.post<TUserModel['getAllUserSuccessResponse']>(
        endpoints.user.fontend.all,
        requestPayload,
      );

      return res?.data;
    },
  });
};

export const useFontEndGetAllusers = (payload: TCommonSchema['BaseApiPaginationPayload']) => {
  return useGetAllUsers({
    ...payload,
    limit: payload.limit ?? 10,
  });
};

export const useGetUser = (id?: string) => {
  return useQuery<TUserModel['getUserResponseById'], Error>({
    queryKey: [UserQueryEnum.UserGet, id],
    queryFn: async () => {
      const res = await axiosInstance.get<TUserModel['getUserResponseById']>(
        `${endpoints.user.users.get}/${id}`,
      );

      return res?.data;
    },
    enabled: Boolean(id),
    retry: false,
  });
};

export const useUserSave = () => {
  const queryClient = useQueryClient();

  return useMutation<TUserModel['getUserResponseById'], Error, TUserModel['IUserSavePayload']>({
    mutationKey: [UserQueryEnum.UserSave],
    mutationFn: async (payload) => {
      const res = await axiosInstance.post<TUserModel['getUserResponseById']>(
        endpoints.user.fontend.save,
        payload,
      );

      return res?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [UserQueryEnum.UserAll] });
    },
  });
};

export const useUserUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation<TUserModel['getUserResponseById'], Error, TUserModel['IUserUpdatePayload']>({
    mutationKey: [UserQueryEnum.UserUpdate],
    mutationFn: async ({ id, data }) => {
      data.set('id', id);

      const res = await axiosInstance.put<TUserModel['getUserResponseById']>(
        endpoints.user.fontend.update,
        data,
      );

      return res?.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: [UserQueryEnum.UserAll] });
      queryClient.setQueryData([UserQueryEnum.UserGet, response.data._id], response);
    },
  });
};

export const useFrontEndUserSave = () => {
  return useUserSave();
};

export const useFrontEndUserDelete = () => {
  const queryClient = useQueryClient();

  return useMutation<TUserFrontEndModel['IUserFrontendDeleteResponse'], Error, string>({
    mutationKey: [UserQueryEnum.UserDelete],
    mutationFn: async (id: string) => {
      const res = await axiosInstance.delete<TUserFrontEndModel['IUserFrontendDeleteResponse']>(
        `${endpoints.user.fontend.delete}/${id}`,
      );

      return res?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [UserQueryEnum.UserAll],
      });
    },
  });
};

export const useFrontEndUserUpdate = () => {
  return useUserUpdate();
};

export const useFrontEndUserStatusChange = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TUserFrontEndModel['getUserFrontendResponseById'],
    Error,
    TUserFrontEndModel['IUserStatusChangePayload']
  >({
    mutationKey: [UserQueryEnum.UserStatusChange],
    mutationFn: async (payload: TUserFrontEndModel['IUserStatusChangePayload']) => {
      const res = await axiosInstance.put<TUserFrontEndModel['getUserFrontendResponseById']>(
        endpoints.user.fontend.status,
        payload,
      );

      return res?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [UserQueryEnum.UserAll],
      });
    },
  });
};
export const useUserChangeStatus = () => {
  return useMutation<
    TUserModel['getUserResponseById'],
    Error,
    TUserModel['IUserStatusChangePayload']
  >({
    mutationKey: [UserQueryEnum.UserStatusChange],
    mutationFn: async (payload: TUserModel['IUserStatusChangePayload']) => {
      const res = await axiosInstance.put<TUserModel['getUserResponseById']>(
        endpoints.user.fontend.status,
        payload,
      );

      return res?.data;
    },
  });
};

export const useAdminPasswordUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TUserModel['getUserResponseById'],
    Error,
    TUserModel['IUserPassWordChangePayload']
  >({
    mutationKey: [UserQueryEnum.UserPasswordUpdate],
    mutationFn: async (payload: TUserModel['IUserPassWordChangePayload']) => {
      const res = await axiosInstance.put<TUserModel['getUserResponseById']>(
        endpoints.user.users.changePassword,
        payload,
      );

      return res?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [UserQueryEnum.UserAll],
      });
    },
  });
};

export const userService = {
  useGetAllUsers,
  useFontEndGetAllusers,
  useGetUser,
  useUserSave,
  useUserUpdate,
  useFrontEndUserSave,
  useFrontEndUserDelete,
  useFrontEndUserUpdate,
  useFrontEndUserStatusChange,
  useUserChangeStatus,
  useAdminPasswordUpdate,
};
