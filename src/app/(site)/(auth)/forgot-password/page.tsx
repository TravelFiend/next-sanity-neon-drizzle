import AuthForm from '@/components/account/AuthForm';
import { getCurrentUser } from '@/_dal/session.server';
import { redirect } from 'next/navigation';

export default async function ForgotPwPage() {
  const user = await getCurrentUser({
    withFullUser: false,
    redirectIfNotFound: false
  });
  if (user) redirect('/account');

  return (
    <div className="flex w-full justify-center">
      <AuthForm mode="sendPwReset" />
    </div>
  );
}
