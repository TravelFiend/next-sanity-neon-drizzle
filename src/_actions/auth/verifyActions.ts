'use server';

import 'server-only';
import { createUserSession } from '../../_dal/session.server';
import type { UserSession } from '@/_zodSchemas/oAuthZod';
import { sendEmail } from '@/lib/utils/sendEmail';
import { ActionState, DirectAction } from '@/types/actions';
import SignupEmail from '../../../emails/SignupEmail';
import { getEmailDataFromEmailAddress } from '@/_dal/getters/emailDataGetter';
import { VerifyType } from '@/_drizzle/schemas';
import { setVerified } from '@/_dal/setters/verifySetters';
import { getUserByTempKey } from '@/_dal/getters/verifyGetters';

const verifyUserAction = async (
  vKey: string
): Promise<ActionState<UserSession>> => {
  try {
    const userInfo = await setVerified(vKey, 'new_customer');

    if (!userInfo) {
      return {
        success: false,
        errors: {
          message: ['The verification link is invalid or has expired.']
        }
      };
    }

    if (userInfo.success && 'id' in userInfo) {
      // FIXME: createUserSession is failing
      await createUserSession({ id: userInfo.id, role: userInfo.role });

      return {
        success: true,
        message: 'Verified - Logging you in...',
        data: { id: userInfo.id, role: userInfo.role }
      };
    }

    return {
      success: false,
      errors: {
        verifUnsuccessful: ['Verification Unsuccessful']
      }
    };
  } catch (err) {
    if (err instanceof Error) {
      return {
        success: false,
        errors: {
          message: ['An error occurred during verification. Please try again.']
        }
      };
    }
    throw err;
  }
};

const loginVerifiedUser = async (user: UserSession): Promise<DirectAction> => {
  try {
    await createUserSession(user);
    return {
      success: true
    };
  } catch (err) {
    throw new Error('Error logging you in', {
      cause: err
    });
  }
};

const resendVerificationEmail = async (email: string, type: VerifyType) => {
  try {
    const requiredData = await getEmailDataFromEmailAddress(email, type);

    if (!requiredData) {
      return {
        success: false,
        errors: {
          noUserFound: ['No user found with the entered email address.']
        }
      };
    }

    const { firstName, username, newVKey } = requiredData;

    if (!newVKey) {
      throw new Error('Missing data to send verification email');
    }

    const displayName = username ?? firstName ?? email;

    return await sendEmail({
      subject: 'StyleMonitor - Verify your email',
      recipients: [email],
      template: SignupEmail,
      templateData: {
        displayName,
        vKey: newVKey
      }
    });
  } catch (err) {
    console.error(`Action Error: ${err}`);
    return {
      success: false,
      errors: {
        generic: [
          'There was a problem resending the verification email. Please try again.'
        ]
      }
    };
  }
};

const resendVerificationByVKey = async (vKey: string, type: VerifyType) => {
  try {
    const userRecord = await getUserByTempKey(vKey, type);

    if (!userRecord?.email) {
      return {
        success: false,
        errors: {
          message: ['No user found for this verification key.']
        }
      };
    }

    return await resendVerificationEmail(userRecord.email, type);
  } catch (err) {
    console.error(`Action Error: ${err}`);
    return {
      success: false,
      errors: {
        generic: [
          'There was a problem resending the verification email. Please try again.'
        ]
      }
    };
  }
};

export {
  verifyUserAction,
  loginVerifiedUser,
  resendVerificationEmail,
  resendVerificationByVKey
};
