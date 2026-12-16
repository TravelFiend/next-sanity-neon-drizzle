import { getCurrentUser } from '@/_dal/session.server';
import Link from 'next/link';

// TODO: delete this page when we have the route pointing to just `/account`
export default async function VerifyAccountPage() {
  await getCurrentUser({
    withFullUser: false,
    redirectIfNotFound: true
  });

  return (
    <div className="flex flex-col items-center">
      <h2>Account successfully verified!</h2>

      <div className="flex min-h-96 w-full flex-col items-center justify-around">
        <p>
          <Link
            href="/account"
            className="flex h-1/2 max-h-140 w-11/12 items-center justify-center rounded-md border border-tertiary bg-primary-dark p-6 text-secondary-light sm:w-full"
          >
            Go to account page
          </Link>
        </p>
        <p>
          <Link
            href="/"
            className="flex h-1/2 max-h-140 w-11/12 items-center justify-center rounded-md border border-tertiary bg-primary-dark p-6 text-secondary-light sm:w-full"
          >
            Go to home page
          </Link>
        </p>
      </div>
    </div>
  );
}
