import { z } from 'zod';

import { UserRole } from '@/types/apps/userTypes';
import { TCommonSchema } from '@/types/common/common.schema';

export const userStatusValues = ['Active', 'Inactive'] as const;

export const userFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  userName: z.string().trim().min(1, 'Username is required'),
  password: z.string().trim().optional(),
});

export type TUserModel = {
  IDoc: {
    _id: string;
    role?: UserRole | string;
    firstName?: string;
    lastName?: string;
    fullName: string;
    email: string;
    userName: string;
    profileImage: string | null;
    status: string;
    createdAt: string;
  };
  IUserGetAllPayload: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    sortField?: string;
    sortOrder?: string;
    role?: string;
  };
  IUserGetAllResponse: {
    meta: TCommonSchema['BaseMetaResponse'];
    docs: TUserModel['IDoc'][];
  };
  IUserFormValues: z.infer<typeof userFormSchema>;
  IUserSavePayload: FormData;
  IUserUpdatePayload: {
    id: string;
    data: FormData;
  };
  IUserStatusChangePayload: {
    status: string;
    id: string;
  };
  IUserDeleteResponse: {
    statusCode: number;
    message: string;
  };
  IUserGetRolePayload: {
    roleGroup: string;
    page: number;
    limit: number;
    search?: string;
    status?: string;
    sortField?: string;
    sortOrder?: string;
  };
  IUserPassWordChangePayload: {
    currentPassword: string;
    password: string;
    id: string;
  };
  IAdminResponseBody: {
    _id: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    userName: string;
    profileImage: string;
    isEmailVerified: boolean;
    status: string;
    createdAt: string; // ISO date string
  };
  IAdminDeleteResponse: {
    statusCode: number;
    message: string;
  };
  getUserResponseById: TCommonSchema['BaseApiResponse'] & {
    data: TUserModel['IAdminResponseBody'];
  };
  getAllUserSuccessResponse: TCommonSchema['BaseApiResponse'] & {
    data: TUserModel['IUserGetAllResponse'];
  };
};

export type TUserFrontEndModel = {
  IDoc: {
    _id: string;
    fullName: string;
    email: string;
    userName: string;
    profileImage: string | null;
    status: string;
    createdAt: string;
    address: string;
  };
  IUserGetAllPayload: {
    page: number;
    limit: number;
    search?: string;
    status?: string;
    sortField?: string;
    sortOrder?: string;
  };
  IUserGetAllResponse: {
    meta: TCommonSchema['BaseMetaResponse'];
    docs: TUserFrontEndModel['IDoc'][];
  };
  IUserSavePayloadFromData: FormData;
  IUserSavePayload: {
    fullName: string;
    email: string;
    userName: string;
    password: string;
    profileImage: string | null;
    role: string;
  };
  IUserUpdatePayload: {
    id: string;
    fullName: string;
    email: string;
    userName: string;
    profileImage: string | null;
    role: string;
  };
  IUserStatusChangePayload: {
    status: string;
    id: string;
  };
  IUserDeletePayload: {
    id: string;
  };
  IUserGetRolePayload: {
    roleGroup: string;
    page: number;
    limit: number;
    search?: string;
    status?: string;
    sortField?: string;
    sortOrder?: string;
  };
  IUserFrontendResponseBody: {
    _id: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    userName: string;
    profileImage: string;
    isEmailVerified: boolean;
    status: string;
    createdAt: string;
  };
  IUserFrontendDeleteResponse: {
    statusCode: number;
    message: string;
  };
  getUserFrontendResponseById: TCommonSchema['BaseApiResponse'] & {
    data: TUserFrontEndModel['IUserFrontendResponseBody'];
  };
  getAllUserFrontendSuccessResponse: TCommonSchema['BaseApiResponse'] & {
    data: TUserFrontEndModel['IUserGetAllResponse'];
  };
};
