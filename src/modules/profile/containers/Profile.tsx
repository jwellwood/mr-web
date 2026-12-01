import { useQuery } from '@apollo/client/react';
import { lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '../../../components';
import { FETCH_USER } from '../graphql';

const ProfileView = lazy(() => import('../components/ProfileView'));
const ProfileOrganizations = lazy(() => import('./ProfileOrganization'));
const ProfileTeams = lazy(() => import('./ProfileTeams'));

export default function ProfileContainer() {
  const { data, loading, error } = useQuery(FETCH_USER);
  const { t } = useTranslation('profile');

  return (
    <PageContainer title={t('PAGES.PROFILE')}>
      <>
        <ProfileView data={data} loading={loading} error={error} />
        <ProfileOrganizations />
        <ProfileTeams />
      </>
    </PageContainer>
  );
}
