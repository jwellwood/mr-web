import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import { FormModal } from '../../../components/modals';
import { TApolloError } from '../../../types/apollo';
import { T_FETCH_TEAM_ADMIN_VIEW } from '../graphql';
import TeamAdminView from './TeamAdminView';

interface Props {
  teamId?: string;
  opener?: ReactNode;
  data?: T_FETCH_TEAM_ADMIN_VIEW;
  loading: boolean;
  error?: TApolloError;
  onOpen: () => void;
  onClose: () => void;
}

export default function AdminTeamContent({
  teamId,
  opener,
  data,
  loading,
  error,
  onOpen,
  onClose,
}: Props) {
  const { t } = useTranslation('admin');

  return (
    <FormModal title={t('HEADERS.ADMIN_USERS')} opener={opener} onOpen={onOpen} onClose={onClose}>
      {() =>
        teamId ? (
          <TeamAdminView data={data} loading={loading} error={error} teamId={teamId} />
        ) : (
          <DataError error={{ message: t('ERRORS.MISSING_TEAM_ID') }} />
        )
      }
    </FormModal>
  );
}
