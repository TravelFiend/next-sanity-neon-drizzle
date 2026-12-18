// import FormErrors from '@/components/form/FormErrors';

import AuthForm from '@/components/account/AuthForm';

export default async function ResetPasswordPage({
  params
}: {
  params: Promise<{ vKey: string }>;
}) {
  const { vKey } = await params;

  return (
    <div className="flex w-screen items-center justify-center">
      <>
        <h2 className="w-full font-sans text-xl text-gray-100">
          Reset Your Password
        </h2>

        {/* TODO: put the user's email here so they can know it's actually their email they're changing*/}

        <AuthForm mode="resetPw" vKey={vKey} />
      </>

      {/* <FormErrors
            errors={result.errors}
            className="flex h-full items-center justify-center"
            errorClassName="text-slate-900"
          />
        )} */}
    </div>
  );
}
