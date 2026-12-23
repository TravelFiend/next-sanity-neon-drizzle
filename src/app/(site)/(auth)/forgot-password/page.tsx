import AuthForm from '@/components/auth/AuthForm';

export default async function ForgotPwPage() {
  return (
    <div className="flex w-full justify-center">
      <AuthForm mode="sendPwResetEmail" />
    </div>
  );
}
