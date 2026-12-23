'use server';

import 'server-only';
import { hash, verify } from 'argon2';
import {
  type ResetPw,
  type UserLogin,
  type UserSignup,
  loginFormSchema,
  signupFormSchema,
  sendPwResetFormSchema,
  resetPwFormSchema
} from '@/_zodSchemas/userZod';
import zodValidate from '@/lib/utils/zodValidate';
import { removeSessionUser } from '@/_dal/session.edge';
import { createUserSession } from '@/_dal/session.server';
import { redirect } from 'next/navigation';
import { getOAuthClient } from '@/auth/oAuth/oAuthBase';
import type { ActionState } from '@/types/actions';
import { revalidatePath } from 'next/cache';
import {
  resetPwUserId,
  resetPwVKey,
  setNewUser
} from '@/_dal/setters/userSetters';
import { getExistingUser } from '@/_dal/getters/userGetters';
import { sendEmail } from '@/lib/utils/sendEmail';
import SignupEmail from '../../../emails/SignupEmail';
import { getEmailDataFromEmailAddress } from '@/_dal/getters/emailDataGetter';
import PasswordResetEmail from '../../../emails/PasswordResetEmail';
import { sha256Base64Url } from '@/lib/utils/cryptoFunctions';
import type { UserSession } from '@/_zodSchemas/oAuthZod';
import type {
  InsertUser,
  OAuthProvider
} from '@/_drizzle/schemas/usersDrizzle';

const signup = async (
  prevState: unknown,
  formData: FormData
): Promise<ActionState<UserSignup>> => {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password')
  };

  const parsed = zodValidate(raw, signupFormSchema);
  if (!parsed.success) return parsed;

  const { email, password }: UserSignup = parsed.data;
  const pwHash = await hash(password!);

  const newUser: InsertUser = {
    email,
    password: pwHash
  };

  try {
    const user = await setNewUser(newUser);

    await createUserSession({ id: user.id, role: user.role });

    if (user?.verificationKey) {
      const displayName = user.username ?? user.firstName ?? user.email;

      // TODO: update the recipient to be dynamic based on signup email
      await sendEmail({
        subject: 'Welcome to MJM LLC!',
        recipients: ['mikegrace274@gmail.com'],
        template: SignupEmail,
        templateData: {
          displayName,
          vKey: user.verificationKey
        }
      });
    }

    return {
      success: true,
      message: 'Account successfully created',
      userId: user.id
    };
  } catch (err) {
    if (err instanceof Error) {
      console.error('Insert failed:', err);

      const cause = err.cause as { constraint?: string };
      if (cause?.constraint === 'users_email_unique') {
        return {
          success: false,
          errors: {
            email: ['An account already exists with this email.']
          }
        };
      }
    }
    throw err;
  }
};

const login = async (
  prevState: unknown,
  formData: FormData
): Promise<ActionState<UserLogin>> => {
  const raw = {
    email: formData.get('email')?.toString(),
    password: formData.get('password')?.toString()
  };

  const parsed = zodValidate(raw, loginFormSchema);
  if (!parsed.success) return parsed;

  const { email, password }: UserLogin = parsed.data;

  const existingUser = await getExistingUser(email);

  if (!existingUser) {
    return {
      success: false,
      errors: {
        login: ['Invalid email or password']
      },
      data: raw
    };
  }

  const isVerified = !!existingUser.verifiedAt;

  try {
    const passwordsMatch = await verify(existingUser.password!, password);

    if (passwordsMatch) {
      await createUserSession(existingUser);

      return {
        success: true,
        message: 'Login successful',
        userId: existingUser.id,
        data: {
          isVerified
        }
      };
    } else {
      throw new Error('Incorrect email and/or password');
    }
  } catch (err) {
    if (err instanceof Error) {
      return {
        success: false,
        errors: {
          login: [err.message]
        },
        data: raw
      };
    }

    throw err;
  }
};

const sendPwResetEmail = async (
  prevState: unknown,
  formData: FormData
): Promise<ActionState<Partial<UserSignup>>> => {
  const raw = {
    email: formData.get('email')?.toString()
  };

  const parsed = zodValidate(raw, sendPwResetFormSchema);
  if (!parsed.success) return parsed;

  const { email }: Pick<UserLogin, 'email'> = parsed.data;

  try {
    const requiredData = await getEmailDataFromEmailAddress(email, 'reset_pw');

    if (!requiredData) {
      return {
        success: false,
        errors: {
          noUserFound: ['No user found with the entered email address.']
        }
      };
    }

    await sendEmail({
      subject: 'MJM LLC - Reset Password',
      recipients: [email],
      template: PasswordResetEmail,
      templateData: {
        vKey: requiredData.newVKey!
      }
    });

    return {
      success: true,
      message: 'Password reset email sent',
      userId: requiredData.id
    };
  } catch (err) {
    if (err instanceof Error) {
      return {
        success: false,
        errors: {
          message: ['Something went wrong with your request. Please try again']
        },
        data: raw
      };
    }

    throw err;
  }
};

const resetPw = async (
  prevState: unknown,
  formData: FormData
): Promise<ActionState<ResetPw>> => {
  const raw = {
    vKey: formData.get('vKey')?.toString(),
    password: formData.get('password')?.toString(),
    confirmedNewPw: formData.get('confirmedNewPw')?.toString()
  };

  const parsed = zodValidate(raw, resetPwFormSchema);
  if (!parsed.success) return parsed;
  const { vKey, password, confirmedNewPw } = parsed.data;

  if (password !== confirmedNewPw) {
    return {
      success: false,
      errors: {
        message: ['Passwords do not match, please try again']
      }
    };
  }

  const normalizedVKey = typeof vKey === 'string' ? vKey.trim() : null;
  const hashedVKey = normalizedVKey
    ? await sha256Base64Url(normalizedVKey)
    : undefined;

  // TODO: check if the entered password matches, and send feedback to use a new password if so
  try {
    const loginInfo = hashedVKey
      ? await resetPwVKey(password, hashedVKey)
      : await resetPwUserId(password);

    if (!loginInfo.success) {
      return {
        success: false,
        errors: {
          message: [
            'There was an issue updating your password. Please try again'
          ]
        }
      };
    }

    if (loginInfo.success && hashedVKey) {
      await createUserSession(loginInfo.data as UserSession);
    }

    return {
      success: true,
      message: 'Password successfully updated!'
    };
  } catch (err) {
    if (err instanceof Error) {
      return {
        success: false,
        errors: {
          login: ['Something went wrong, please try again']
        },
        data: parsed.data
      };
    }

    throw err;
  }
};

const logout = async () => {
  await removeSessionUser();
  revalidatePath('/', 'layout');
  redirect('/');
};

const oAuthLogin = async (provider: OAuthProvider) => {
  const oAuthClient = getOAuthClient(provider);

  const url = await oAuthClient.createAuthUrl();
  redirect(url);
};

// Unified auth action
type AuthActionState =
  | ActionState<UserSignup>
  | ActionState<UserLogin>
  | ActionState<Partial<UserSignup>>;

export type AuthMode = 'signup' | 'login' | 'sendPwResetEmail' | 'resetPw';

const authAction = async (
  prevState: unknown,
  formData: FormData
): Promise<AuthActionState> => {
  const mode = formData.get('mode') as AuthMode;

  switch (mode) {
    case 'signup':
      return await signup(prevState, formData);
    case 'login':
      return await login(prevState, formData);
    case 'sendPwResetEmail':
      return await sendPwResetEmail(prevState, formData);
    case 'resetPw':
      return await resetPw(prevState, formData);
    default:
      return {
        success: false,
        errors: { general: ['Unknown action'] }
      };
  }
};

export { authAction, logout, oAuthLogin };
