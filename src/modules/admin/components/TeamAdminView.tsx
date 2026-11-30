import { CustomTypography, DataError, SectionContainer } from '../../../components';
import { IListItem } from '../../../components/lists';
import { Spinner } from '../../../components/loaders';
import { TApolloError } from '../../../types/apollo';
import { T_FETCH_TEAM_ADMIN_VIEW } from '../graphql';
import AdminCode from './AdminCode';
import UsersList from './UsersList';

interface Props {
  data?: T_FETCH_TEAM_ADMIN_VIEW;
  loading: boolean;
  error?: TApolloError;
  teamId?: string;
}

export default function TeamAdminView({ data, loading, error, teamId }: Props) {
  const { adminUsers, teamAdminAccessCode } = data?.team || {
    adminUsers: [],
    teamAdminAccessCode: '',
  };

  const adminUserList: IListItem[] = adminUsers.map(user => ({
    label: user.username,
    value: user.email,
  }));

  const renderContent = () => {
    if (loading) {
      return <Spinner />;
    }
    if (error) {
      return <DataError error={error} />;
    }
    return (
      <>
        <CustomTypography bold size="lg" color="data">
          {data?.team?.teamName}
        </CustomTypography>
        <AdminCode accessCode={teamAdminAccessCode} teamId={teamId} />
        <UsersList users={adminUserList} />
      </>
    );
  };

  return <SectionContainer>{renderContent()}</SectionContainer>;
}
