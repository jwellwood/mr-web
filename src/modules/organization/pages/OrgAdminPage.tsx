import { lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '../../../components';
import { CustomTabs, ITab } from '../../../components/tabs';
import { TAB_TYPES } from '../../../constants';
import { getOrgAdminLinks } from '../helpers/getOrgAdminLinks';

const OrgTeams = lazy(() => import('../containers/OrgTeams'));
const OrgSeasons = lazy(() => import('../../seasons/containers/OrgSeasons'));
const AdminCompetitions = lazy(() => import('../../competitions/containers/AdminCompetitions'));
const OrgAdminUsers = lazy(() => import('../../admin/containers/OrgAdmin'));
const OrgSetupCheckList = lazy(() => import('../components/OrgSetupCheckList'));

export default function OrgAdmin() {
  const { t } = useTranslation('organization');

  const tabs: ITab[] = [
    { label: t('TABS.SEASONS'), component: <OrgSeasons isAdminView={true} /> },
    { label: t('TABS.TEAMS'), component: <OrgTeams isAdminView /> },
    { label: t('TABS.COMPETITIONS'), component: <AdminCompetitions /> },
    { label: t('TABS.USERS'), component: <OrgAdminUsers /> },
  ];

  return (
    <PageHeader title={t('PAGES.ADMIN')} links={getOrgAdminLinks(t)}>
      <>
        <OrgSetupCheckList />
        <CustomTabs type={TAB_TYPES.ORG_ADMIN} tabs={tabs} level="secondary" />
      </>
    </PageHeader>
  );
}
