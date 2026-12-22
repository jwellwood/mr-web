import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { useAuth, useCustomParams } from '../../../hooks';
import AddAward from '../../awards/containers/AddAward';

const Awards = lazy(() => import('../../awards/containers/Awards'));

interface Props {
  seasonId: string;
  loading?: boolean;
}

export default function SeasonAwards({ seasonId, loading }: Props) {
  const { t } = useTranslation('teamseasons');
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);

  return (
    <SectionContainer
      title={t('TABS.AWARDS')}
      secondaryAction={isTeamAuth ? <AddAward seasonId={seasonId} /> : undefined}
    >
      {loading ? (
        <Spinner />
      ) : (
        <Suspense fallback={<Spinner />}>
          <Awards season_id={seasonId} />
        </Suspense>
      )}
    </SectionContainer>
  );
}
