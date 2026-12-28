import { skipToken, useQuery } from '@apollo/client/react';
import { type ReactNode, useState } from 'react';
import { useCustomParams } from '../../../hooks/useCustomParams';
import AdminTeamContent from '../components/AdminTeamContent';
import { FETCH_TEAM_ADMIN_VIEW } from '../graphql';

interface Props {
  teamId?: string;
  opener?: ReactNode;
}

export default function AdminTeam({ teamId: selectedTeamId, opener }: Props) {
  const { teamId: routeTeamId } = useCustomParams();
  const teamId = selectedTeamId ?? routeTeamId;
  const [open, setOpen] = useState(false);
  const { data, loading, error } = useQuery(
    FETCH_TEAM_ADMIN_VIEW,
    open && teamId ? { variables: { teamId } } : skipToken
  );

  return (
    <AdminTeamContent
      teamId={teamId}
      opener={opener}
      data={data}
      loading={loading}
      error={error}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
    />
  );
}
