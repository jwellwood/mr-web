import { useQuery } from '@apollo/client/react';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks/useCustomParams';
import AdminTeamView from '../components/TeamAdminView';
import { FETCH_TEAM_ADMIN_VIEW } from '../graphql';

interface Props {
  teamId?: string;
  opener?: ReactNode;
}

export default function AdminTeam({ teamId: selectedTeamId, opener }: Props) {
  const { t } = useTranslation('admin');
  const { teamId: routeTeamId } = useCustomParams();
  const teamId = selectedTeamId ?? routeTeamId;

  return (
    <FormModal title={t('HEADERS.ADMIN_USERS')} opener={opener}>
      {() =>
        teamId ? (
          <AdminTeamContent teamId={teamId} />
        ) : (
          <DataError error={{ message: t('ERRORS.MISSING_TEAM_ID') }} />
        )
      }
    </FormModal>
  );
}

function AdminTeamContent({ teamId }: { teamId: string }) {
  const { data, loading, error } = useQuery(FETCH_TEAM_ADMIN_VIEW, {
    variables: { teamId },
  });

  return <AdminTeamView data={data} loading={loading} error={error} teamId={teamId} />;
}
