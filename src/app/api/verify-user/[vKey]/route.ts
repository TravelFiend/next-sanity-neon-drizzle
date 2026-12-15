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
