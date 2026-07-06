'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify-icon/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

import { profileService } from '@/api/hooks/profile/hooks';
import { Button } from '@/components/ui/button';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { clearAuthSession } from '@/lib/auth-session';
import { ROUTES } from '@/navigation/sidebar/routes';

const passwordSchema = z
  .object({
    currentPassword: z.string().min(6, { message: 'Current password is required' }),
    password: z.string().min(8, { message: 'Minimum 8 characters are required' }),
    confirmPassword: z.string().min(8, { message: 'Minimum 8 characters are required' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type TPasswordFormValues = z.infer<typeof passwordSchema>;

export default function ChangePassword() {
  const [showPassword, setShowPassword] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const { mutate: changePassword, isPending } = profileService.useChangePassHook();
  const router = useRouter();

  const form = useForm<TPasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      password: '',
      confirmPassword: '',
    },
  });

  const toggleVisibility = (key: keyof typeof showPassword) => {
    setShowPassword((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const onSubmit = (values: TPasswordFormValues) => {
    changePassword(
      {
        currentPassword: values.currentPassword,
        newPassword: values.password,
      },
      {
        onSuccess: (response) => {
          form.reset();
          toast.success(response.message || 'Password changed successfully.');
          clearAuthSession({ broadcast: true, reason: 'logout' });
          router.replace(ROUTES.auth.login);
        },
      },
    );
  };

  return (
    <div className="grid gap-6">
      <CardHeader className="px-0">
        <CardTitle className="text-2xl font-semibold">Change Password</CardTitle>
      </CardHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 px-0 pt-0">
            <div className="text-muted-foreground text-sm">
              <p className="font-medium">Password Requirements:</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                <li>Minimum 8 characters</li>
                <li>Must match the confirm password</li>
              </ul>
            </div>

            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword.current ? 'text' : 'password'}
                        placeholder="Enter current password"
                        {...field}
                      />
                      <button
                        type="button"
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                        onClick={() => toggleVisibility('current')}
                      >
                        <Icon icon={showPassword.current ? 'mdi:eye-off' : 'mdi:eye'} />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword.next ? 'text' : 'password'}
                        placeholder="Enter new password"
                        {...field}
                      />
                      <button
                        type="button"
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                        onClick={() => toggleVisibility('next')}
                      >
                        <Icon icon={showPassword.next ? 'mdi:eye-off' : 'mdi:eye'} />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword.confirm ? 'text' : 'password'}
                        placeholder="Re-enter password"
                        {...field}
                      />
                      <button
                        type="button"
                        className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2"
                        onClick={() => toggleVisibility('confirm')}
                      >
                        <Icon icon={showPassword.confirm ? 'mdi:eye-off' : 'mdi:eye'} />
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Changing...' : 'Change Password'}
              </Button>
              <Button type="button" variant="outline" onClick={() => form.reset()}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </form>
      </Form>
    </div>
  );
}
