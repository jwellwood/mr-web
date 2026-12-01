import { useQuery } from '@apollo/client/react';
import type { ReactElement } from 'react';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { PresentationModal } from '../../../components/modals';
import { useAuth, useCustomParams } from '../../../hooks';
import TrophyView from '../components/TrophyView';
import { FETCH_TROPHY } from '../graphql';
import EditTrophy from './EditTrophy';

interface Props {
  trophyId: string;
  buttonElement: ReactElement;
}

export default function Trophy({ trophyId, buttonElement }: Props) {
  return (
    <PresentationModal buttonElement={buttonElement}>
      {close => <TrophyContent trophyId={trophyId} onDeleted={close} />}
    </PresentationModal>
  );
}

function TrophyContent({ trophyId, onDeleted }: { trophyId: string; onDeleted: () => void }) {
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);
  const { data, loading, error } = useQuery(FETCH_TROPHY, { variables: { trophyId } });

  if (error) return <DataError error={error} />;
  if (loading && !data) return <Spinner />;

  return (
    <>
      <TrophyView data={data} loading={loading} />
      {isTeamAuth && data?.trophy && <EditTrophy trophy={data.trophy} onDeleted={onDeleted} />}
    </>
  );
}
