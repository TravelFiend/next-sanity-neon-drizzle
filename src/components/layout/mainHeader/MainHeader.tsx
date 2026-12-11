import type { MainNavRes } from '@sanityTypes/derivedTypes';
import { getCurrentUser } from '@/_actions/auth/session.server';
import MainHeaderView from './MainHeaderView';

type MainHeaderProps = {
  navData: MainNavRes;
};

const MainHeader = async ({ navData }: MainHeaderProps) => {
  if (!navData) return null;

  const user = await getCurrentUser({
    withFullUser: false,
    redirectIfNotFound: false
  });

  return <MainHeaderView user={user} navData={navData} />;
};

export default MainHeader;
