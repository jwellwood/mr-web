import { useQuery } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks/useCustomParams';
import OrgAdminView from '../components/OrgAdminView';
import { FETCH_ORG_ADMIN_VIEW } from '../graphql';

export default function OrgAdminUsers() {
  const { t } = useTranslation('admin');

  return <FormModal title={t('HEADERS.ADMIN_USERS')}>{() => <OrgAdminContent />}</FormModal>;
}

function OrgAdminContent() {
  const { orgId } = useCustomParams();
  const { data, loading, error } = useQuery(FETCH_ORG_ADMIN_VIEW, {
    variables: { orgId: orgId! },
  });

  return <OrgAdminView org={data?.org} loading={loading} error={error} />;
}
