'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { profileSchema, type TProfileFormValues } from '../zod/profile.zod';

import { profileService } from '@/api/hooks/profile/hooks';
import { ProfileQueryEnum } from '@/api/hooks/profile/key';
import { TProfileSchema } from '@/api/hooks/profile/schema';
import { Button } from '@/components/ui/button';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { MediaImage } from '@/components/ui/media-image';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { resolveMediaUrl } from '@/lib/media';
import { queryClient } from '@/lib/query-client';

type ProfileData = TProfileSchema['IProfileDetailsData'];

const getUpdatedProfileImage = (data: Record<string, unknown>) => {
  if (typeof data.profileImage === 'string') {
    return data.profileImage;
  }

  const nestedUser = data.user;

  if (
    nestedUser &&
    typeof nestedUser === 'object' &&
    'profileImage' in nestedUser &&
    typeof nestedUser.profileImage === 'string'
  ) {
    return nestedUser.profileImage;
  }

  return null;
};

const toAuthUser = (data: ProfileData, currentUser: ReturnType<typeof useAuth>['user']) => ({
  ...(currentUser || {}),
  ...data,
  _id: currentUser?._id || data.id,
  role: currentUser?.role || {
    _id: data.roleId,
    role: data.roleName,
    roleDisplayName: data.roleName,
  },
  status: currentUser?.status || (data.isActive ? 'active' : 'inactive'),
  createdAt: data.createdAt,
});

const isSameProfile = (data: ProfileData, currentUser: ReturnType<typeof useAuth>['user']) => {
  if (!currentUser) return false;

  return (
    currentUser._id === data.id &&
    currentUser.fullName === data.fullName &&
    currentUser.firstName === data.firstName &&
    currentUser.lastName === data.lastName &&
    currentUser.email === data.email &&
    currentUser.userName === data.userName &&
    currentUser.profileImage === data.profileImage &&
    currentUser.phone === data.phone &&
    currentUser.address === data.address
  );
};

export default function MyProfile() {
  const { user, setUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [existingImage, setExistingImage] = useState<string>(user?.profileImage || '');
  const { mutate: profileChange, isPending } = profileService.useProfileChange();
  const { data: profileDetails, isLoading: isProfileLoading } = profileService.useProfileDetails();

  const form = useForm<TProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      firstName: '',
      lastName: '',
      email: '',
      userName: '',
      phone: '',
      address: '',
    },
  });

  useEffect(() => {
    const profile = profileDetails?.data || user;

    if (!profile) return;

    form.reset({
      fullName: profile.fullName || '',
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      email: profile.email || '',
      userName: profile.userName || '',
      phone: profile.phone || '',
      address: profile.address || '',
    });
    setExistingImage(profile.profileImage || '');

    if (profileDetails?.data && !isSameProfile(profileDetails.data, user)) {
      setUser(toAuthUser(profileDetails.data, user));
    }
  }, [form, profileDetails?.data, setUser, user]);

  const imagePreview = useMemo(() => {
    if (profileImageFile) {
      return URL.createObjectURL(profileImageFile);
    }

    return resolveMediaUrl(existingImage, { folder: 'users/profile-images' });
  }, [existingImage, profileImageFile]);

  useEffect(() => {
    return () => {
      if (profileImageFile && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview, profileImageFile]);

  const handleInputImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    const maxSize = 50 * 1024;

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PNG or JPEG images are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > maxSize) {
      toast.error('Image must be 50KB or smaller.');
      event.target.value = '';
      return;
    }

    setProfileImageFile(file);
  };

  const handleReset = () => {
    form.reset({
      fullName: user?.fullName || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      userName: user?.userName || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
    setProfileImageFile(null);
    setExistingImage(user?.profileImage || '');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = (values: TProfileFormValues) => {
    const formData = new FormData();

    formData.append('fullName', values.fullName);
    formData.append('userName', values.userName);

    if (values.firstName) {
      formData.append('firstName', values.firstName);
    }

    if (values.lastName) {
      formData.append('lastName', values.lastName);
    }

    if (values.phone) {
      formData.append('phone', values.phone);
    }

    if (values.address) {
      formData.append('address', values.address);
    }

    if (profileImageFile) {
      formData.append('profileImage', profileImageFile);
    }

    profileChange(formData, {
      onSuccess: async (response) => {
        const updatedProfileImage = getUpdatedProfileImage(response.data);

        queryClient.setQueryData<TProfileSchema['IProfileDetailsResponse']>(
          [ProfileQueryEnum.Details],
          response,
        );
        setUser(toAuthUser(response.data, user));
        form.reset({
          fullName: response.data.fullName || '',
          firstName: response.data.firstName || '',
          lastName: response.data.lastName || '',
          email: response.data.email || '',
          userName: response.data.userName || '',
          phone: response.data.phone || '',
          address: response.data.address || '',
        });

        if (updatedProfileImage) {
          setExistingImage(updatedProfileImage);
        }

        setProfileImageFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        toast.success(response.message || 'Profile updated successfully.');
      },
    });
  };

  return (
    <div className="grid gap-6">
      <CardHeader className="px-0">
        <CardTitle className="text-2xl font-semibold">Profile Details</CardTitle>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 px-0 pt-0">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="bg-muted relative h-24 w-24 overflow-hidden rounded-md border">
                {imagePreview ? (
                  <MediaImage src={imagePreview} alt="Profile" />
                ) : (
                  <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
                    No image
                  </div>
                )}
              </div>

              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload New Photo
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  accept="image/png,image/jpeg"
                  onChange={handleInputImageChange}
                />

                <FormDescription className="mt-3">
                  Allowed PNG or JPEG. Keep the image within 50KB.
                </FormDescription>
              </div>
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Admin User" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Jane" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="admin@example.com" disabled {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="userName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="admin_jane" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 555 123 4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="221B Baker Street, London" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button type="submit" disabled={isPending}>
                {isPending || isProfileLoading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button type="button" variant="outline" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </CardContent>
        </form>
      </Form>
    </div>
  );
}
