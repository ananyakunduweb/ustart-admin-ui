import * as z from 'zod';

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Invalid email address' }),
  userName: z.string().trim().min(1, 'Username is required'),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
});

export type TProfileFormValues = z.infer<typeof profileSchema>;
