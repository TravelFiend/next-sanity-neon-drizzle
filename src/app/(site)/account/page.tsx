import { logout } from '@/_actions/auth/authActions';
import { getCurrentUser } from '@/_dal/session.server';

export default async function AccountPage() {
  const user = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true
  });

  return (
    <>
      <p>{user.id}</p>

      {!user.verifiedAt && (
        // TODO: add an actual button to resend the verification email
        // TODO: also add a "forgot password" option at login
        <p className="text-tertiary">
          Your account is not verified. Please look in your email for a
          verification email, or CLICK HERE to get a new verification sent to
          your inbox
        </p>
      )}

      <form action={logout}>
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-accent-dark p-4 text-primary-light active:bg-secondary-dark active:text-white"
        >
          Log Out
        </button>
      </form>
    </>
  );
}
