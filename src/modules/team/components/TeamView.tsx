import { DataError } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { ModuleHeader } from '../../../components/composed';
import { IMAGE_TYPE } from '../../../constants';
import { useAuth, useCustomParams } from '../../../hooks';
import { TApolloError } from '../../../types/apollo';
import AdminTeam from '../../admin/containers/AdminTeam';
import Kits from '../components/Kits';
import Organization from '../components/Organization';
import Stadium from '../components/Stadium';
import TeamSetupChecklist from '../components/TeamSetupChecklist';
import EditTeam from '../containers/EditTeam';
import EditTeamBadge from '../containers/EditTeamBadge';
import { T_FETCH_TEAM_QUERY } from '../graphql';

interface Props {
  data?: T_FETCH_TEAM_QUERY;
  loading: boolean;
  error?: TApolloError;
}

export default function TeamView({ data, loading, error }: Props) {
  const { teamName, teamBadge, location, country } = data?.team || {};
  const { teamId } = useCustomParams();
  const { isTeamAuth, authInitialized } = useAuth(teamId);

  return (
    <>
      {error ? (
        <DataError error={error} />
      ) : (
        <>
          {authInitialized && isTeamAuth && !loading && data?.team && (
            <TeamSetupChecklist key={teamId} />
          )}
          {isTeamAuth && (
            <AdminButtonWrapper>
              <EditTeam />
              <EditTeamBadge />
              <AdminTeam />
            </AdminButtonWrapper>
          )}
          <ModuleHeader
            title={teamName}
            badge={teamBadge?.url}
            city={location}
            country={country}
            type={IMAGE_TYPE.BADGE}
            loading={loading}
          />

          <Organization team={data?.team} loading={loading} />
          <Kits team={data?.team} loading={loading} />
          <Stadium team={data?.team} loading={loading} />
        </>
      )}
    </>
  );
}
