import { useQuery } from '@apollo/client/react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { Spinner } from '../../../components/loaders';
import { PresentationModal } from '../../../components/modals';
import { useAuth, useCustomParams } from '../../../hooks';
import AwardView from '../components/AwardView';
import { FETCH_AWARD } from '../graphql';
import EditAward from './EditAward';

type Props = {
  awardId: string;
  buttonElement: ReactElement;
} & ({ seasonId: string; seasonName?: never } | { seasonId?: never; seasonName: string });

export default function Award({ awardId, buttonElement, seasonId, seasonName }: Props) {
  const { t } = useTranslation('awards');

  return (
    <PresentationModal title={t('PAGES.AWARD')} buttonElement={buttonElement}>
      {close => (
        <AwardContent
          awardId={awardId}
          seasonId={seasonId}
          seasonName={seasonName}
          onDeleted={close}
        />
      )}
    </PresentationModal>
  );
}

function AwardContent({
  awardId,
  seasonId,
  seasonName,
  onDeleted,
}: {
  awardId: string;
  seasonId?: string;
  seasonName?: string;
  onDeleted: () => void;
}) {
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);
  const { data, loading, error } = useQuery(FETCH_AWARD, { variables: { awardId } });

  if (error) return <DataError error={error} />;
  if (loading && !data) return <Spinner />;

  return (
    <>
      <AwardView data={data} loading={loading} seasonName={seasonName} />
      {isTeamAuth && seasonId && data?.award && (
        <AdminButtonWrapper>
          <EditAward award={data.award} seasonId={seasonId} onDeleted={onDeleted} />
        </AdminButtonWrapper>
      )}
    </>
  );
}
