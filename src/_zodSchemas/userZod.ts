import { usersTable } from '@/_drizzle/schemas';
import { oAuthProvidersEnum, rolesEnum } from '@/_drizzle/schemas/usersDrizzle';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

const oAuthProvidersZodEnum = z.enum(oAuthProvidersEnum.enumValues);
const rolesZodEnum = z.enum(rolesEnum.enumValues);

const userInsertSchema = createInsertSchema(usersTable, {
  email: schema =>
    schema.max(255).pipe(z.email({ error: 'Please provide a valid email' })),
  password: schema =>
    schema
      .min(8, { error: 'Must be at least 8 characters long' })
      .regex(/[a-z]/, { error: 'Must contain at least one lowercase letter' })
      .regex(/[A-Z]/, { error: 'Must contain at least one uppercase letter' })
      .regex(/[0-9]/, { error: 'Must contain at least one number' })
      .regex(/[^a-zA-Z0-9\s]/, {
        error: 'Must contain at least one special character'
      }),
  firstName: schema => schema.min(1, { error: 'First name is required' }),
  lastName: schema => schema.min(1, { error: 'Last name is required' }),
  role: rolesZodEnum
});
const userSelectSchema = createSelectSchema(usersTable);

const authBaseSchema = userInsertSchema.pick({
  email: true,
  password: true
});

const signupFormSchema = authBaseSchema;

const loginFormSchema = authBaseSchema.extend({
  password: z.string().min(1, { error: 'Please enter a password' })
});

const sendPwResetFormSchema = authBaseSchema.pick({
  email: true
});

const resendVerifyEmailSchema = sendPwResetFormSchema.extend({
  type: z.string().min(1, 'verification type missing from request')
});

const resetPwFormSchema = loginFormSchema.pick({ password: true }).extend({
  confirmedNewPw: z
    .string()
    .min(1, { error: 'Please confirm your new password' }),
  vKey: z.string().optional()
});

type UserSignup = z.infer<typeof signupFormSchema>;
type UserLogin = z.infer<typeof loginFormSchema> & { isVerified?: boolean };
// TODO: make a new type that only grabs necessary data from user
type UserSelect = z.infer<typeof userSelectSchema>;
type UserBasic = Pick<UserSelect, 'id' | 'role'>;
type ResetPw = z.infer<typeof resetPwFormSchema>;
type ResendVerifyEmail = z.infer<typeof resendVerifyEmailSchema>;

export {
  rolesZodEnum,
  oAuthProvidersZodEnum,
  signupFormSchema,
  loginFormSchema,
  sendPwResetFormSchema,
  resendVerifyEmailSchema,
  resetPwFormSchema,
  userInsertSchema,
  userSelectSchema,
  type UserSignup,
  type UserLogin,
  type UserSelect,
  type UserBasic,
  type ResetPw,
  type ResendVerifyEmail
};
