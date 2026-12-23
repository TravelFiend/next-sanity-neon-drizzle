import { logout } from '@/_actions/auth/authActions';
import { getCurrentUser } from '@/_dal/session.server';
import UnverifiedMessage from '@/components/auth/UnverifiedMessage';

export default async function AccountPage() {
  const user = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true
  });

  const type =
    user.role === 'customer'
      ? 'new_customer'
      : user.role === 'artist'
        ? 'artist_verify'
        : user.role === 'musician'
          ? 'musician_verify'
          : undefined;

  return (
    <>
      <p>{user.id}</p>

      {!user.verifiedAt && type && (
        <UnverifiedMessage email={user.email} type={type} />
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
