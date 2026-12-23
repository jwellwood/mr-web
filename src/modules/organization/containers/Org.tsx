import { useQuery } from '@apollo/client/react';
import { DataError, ModuleHeader } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { IMAGE_TYPE } from '../../../constants';
import { useAuth, useCustomParams } from '../../../hooks';
import OrgAdminUsers from '../../admin/containers/OrgAdmin';
import OrgSetupCheckList from '../components/OrgSetupCheckList';
import { FETCH_ORG } from '../graphql';
import EditOrg from './EditOrg';
import UpdateOrgBadge from './UpdateOrgBadge';

export default function Org() {
  const { orgId } = useCustomParams();
  const { isOrgAuth, authInitialized } = useAuth('', orgId);
  const { data, error, loading } = useQuery(FETCH_ORG, { variables: { orgId: orgId! } });

  const renderContent = () => {
    return (
      <>
        {isOrgAuth && (
          <>
            {authInitialized && !loading && data?.org && <OrgSetupCheckList key={orgId} />}
            <AdminButtonWrapper>
              <EditOrg />
              <UpdateOrgBadge />
              <OrgAdminUsers />
            </AdminButtonWrapper>
          </>
        )}
        <ModuleHeader
          loading={loading}
          title={data?.org.name}
          badge={data?.org.badge.url}
          country={data?.org.country}
          city={data?.org.city}
          type={IMAGE_TYPE.BADGE}
        />
      </>
    );
  };

  return error ? <DataError error={error} /> : renderContent();
}
