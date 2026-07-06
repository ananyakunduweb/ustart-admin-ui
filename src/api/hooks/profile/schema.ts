export type TProfileSchema = {
  IProfileUpdatePayload: FormData;

  IProfileDetailsData: {
    id: string;
    email: string;
    userName: string;
    firstName: string;
    lastName: string;
    fullName: string;
    profileImage: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    roleId: string;
    roleName: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };

  IProfileDetailsResponse: {
    success: boolean;
    message: string;
    data: TProfileSchema['IProfileDetailsData'];
    timestamp: string;
    correlationId: string;
  };
  IProfileUpdateResponse: TProfileSchema['IProfileDetailsResponse'];
  IPasswordChangePayload: {
    currentPassword: string;
    newPassword: string;
  };
  IPasswordUpdateResponse: {
    success: boolean;
    message: string;
    timestamp: string;
    correlationId: string;
  };
};
