import { NextResponse } from 'next/server';
import { verifyUserAction } from '@/_actions/auth/verifyActions';
import { createUserSession } from '@/_dal/session.server';

export async function GET(
  request: Request,
  context: { params: Promise<{ vKey: string }> }
) {
  const { vKey } = await context.params;

  if (!vKey) {
    return NextResponse.redirect(
      new URL('/login?error=invalid-link', request.url)
    );
  }

  try {
    const result = await verifyUserAction(vKey);

    if (result.success && result.data?.id && result.data?.role) {
      await createUserSession({ id: result.data.id, role: result.data.role });
      // TODO: also add a "forgot password" option at login
      // TODO: make this go instead to just `/account` with search params to let us know user has just been verified, to allow us to show a `successfully verified` message on the account page, but only for when they first verify
      const url = new URL('/account/verified', request.url);
      return NextResponse.redirect(url);
    } else {
      const url = new URL('/login', request.url);
      url.searchParams.set('error', 'verification_failed');
      return NextResponse.redirect(url);
    }
  } catch (err) {
    const url = new URL('/login', request.url);
    url.searchParams.set('error', `an_error_occurred: ${err}`);
    return NextResponse.redirect(url);
  }
}
