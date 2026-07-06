'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { PageCardHeader } from '@/@core/components/Table/tanstack-table/CardHeader';
import { useGetUser, useUserSave, useUserUpdate } from '@/api/hooks/user/hook';
import { TUserModel, userFormSchema } from '@/api/hooks/user/schema';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileInput } from '@/components/ui/file-input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { MediaImage } from '@/components/ui/media-image';
import { resolveMediaUrl } from '@/lib/media';
import { ROUTES } from '@/navigation/sidebar/routes';

type UserAddEditFormProps = {
  mode: 'create' | 'edit';
  userId?: string;
};

export default function UserAddEditForm({ mode, userId }: UserAddEditFormProps) {
  const router = useRouter();
  const isEditMode = mode === 'edit';
  const { data, isLoading } = useGetUser(userId);
  const createUser = useUserSave();
  const updateUser = useUserUpdate();
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [existingProfileImage, setExistingProfileImage] = useState('');

  const form = useForm<TUserModel['IUserFormValues']>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      userName: '',
      password: '',
    },
  });

  useEffect(() => {
    if (data?.data && isEditMode) {
      form.reset({
        fullName: data.data.fullName || '',
        email: data.data.email || '',
        userName: data.data.userName || '',
        password: '',
      });
      setExistingProfileImage(resolveMediaUrl(data.data.profileImage, { folder: 'users' }));
    }
  }, [data?.data, form, isEditMode]);

  const imagePreview = useMemo(() => {
    if (profileImageFile) {
      return URL.createObjectURL(profileImageFile);
    }

    return existingProfileImage;
  }, [existingProfileImage, profileImageFile]);

  useEffect(() => {
    return () => {
      if (profileImageFile && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview, profileImageFile]);

  const onSubmit = async (values: TUserModel['IUserFormValues']) => {
    if (!isEditMode && !values.password?.trim()) {
      form.setError('password', {
        type: 'manual',
        message: 'Password is required',
      });
      return;
    }

    const formData = new FormData();
    formData.append('fullName', values.fullName);
    formData.append('email', values.email);
    formData.append('userName', values.userName);
    formData.append('role', 'user');

    if (!isEditMode && values.password) {
      formData.append('password', values.password);
    }

    if (profileImageFile) {
      formData.append('profileImage', profileImageFile);
    }

    const response = isEditMode
      ? await updateUser.mutateAsync({ id: userId as string, data: formData })
      : await createUser.mutateAsync(formData);

    toast.success(response.message);
    router.push(ROUTES.users.list);
  };

  const isSubmitting = createUser.isPending || updateUser.isPending;

  if (isEditMode && isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <PageCardHeader title="Edit User" backButton />
        <Card>
          <CardHeader>
            <CardTitle>Edit user</CardTitle>
            <CardDescription>Loading user details...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isEditMode && !data?.data) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <PageCardHeader title="Edit User" backButton />
        <Card>
          <CardHeader>
            <CardTitle>User not found</CardTitle>
            <CardDescription>The selected user was not found on the server.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href={ROUTES.users.list}>Back to users</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <PageCardHeader title={isEditMode ? 'Edit User' : 'Add User'} backButton />
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{isEditMode ? 'Edit user' : 'Add user'}</CardTitle>
          <CardDescription>Add or update a user with the admin user API payload.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter full name" {...field} />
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
                      <FormLabel>User Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter user name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Enter email address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {!isEditMode ? (
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter password"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              <div className="space-y-3">
                <FormLabel>Profile Image</FormLabel>
                <FileInput
                  maxFiles={1}
                  multiple={false}
                  accept={['image/png', 'image/jpeg', 'image/jpg']}
                  onFilesAccepted={(files) => setProfileImageFile(files[0] || null)}
                />

                {imagePreview ? (
                  <div className="relative h-28 w-28 overflow-hidden rounded-xl border">
                    <MediaImage src={imagePreview} alt="User preview" />
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : isEditMode ? 'Save User' : 'Create User'}
                </Button>
                <Button variant="outline" type="button" asChild>
                  <Link href={ROUTES.users.list}>Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

