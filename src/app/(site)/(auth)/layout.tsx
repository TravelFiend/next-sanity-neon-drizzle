import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import ContentWrapper from '@/components/common/ContentWrapper';
import { getCurrentUser } from '@/_dal/session.server';

export default async function authLayout({
  children
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser({
    withFullUser: false,
    redirectIfNotFound: false
  });
  if (user) redirect('/account');

  return (
    <ContentWrapper>
      <section className="mt-16 flex w-full flex-col justify-between sm:mt-32 sm:w-11/12 md:flex-row xl:w-2/3">
        {children}
      </section>
    </ContentWrapper>
  );
}
