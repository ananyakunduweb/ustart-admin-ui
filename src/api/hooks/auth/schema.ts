import { TCommonSchema } from '@/types/common/common.schema';

export type TAuthModel = {
  ILoginReq: {
    email: string;
    password: string;
    deviceToken?: string;
  };
  ILoginResData: {
    _id: string;
    fullName: string;
    email: string;
    role: TAuthModel['IRole'];
    profileImage: string;
    status: string;
    createdAt: string;
  };
  IData: {
    user: TAuthModel['IUserData'];
    accessToken: string;
    refreshToken: string;
  };
  IForgotPassReq: {
    email: string;
  };
  IResetPassReq: {
    token: string;
    newPassword: string;
  };
  IRole: {
    _id: string;
    role: string;
    roleDisplayName: string;
  };
  IUserData: {
    _id: string;
    role: TAuthModel['IRole'];
    fullName: string;
    firstName?: string;
    lastName?: string;
    email: string;
    userName: string;
    profileImage: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    roleId?: string;
    roleName?: string;
    isActive?: boolean;
    status: string;
    createdAt: string;
  };
  IAuthResponseBody: {
    _id: string;
    role: string;
    fullName: string;
    countryCode: string;
    phone: string;
    email: string;
    userName: string;
    password: string;
    profileImage: string;
    emailOtp: string;
    otpExpireTime: string;
    status: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  ILoginResponse: TCommonSchema['BaseApiResponse'] & {
    data: TAuthModel['IData'];
  };
  IAuthSimpleResponse: {
    success: boolean;
    message: string;
    timestamp: string;
    correlationId: string;
  };
  IForgotPassResponse: TAuthModel['IAuthSimpleResponse'];
  IResetPassResponse: TAuthModel['IAuthSimpleResponse'];
};
