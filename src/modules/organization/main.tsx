import { lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '../../components';
import { CustomTabs, ITab } from '../../components/tabs';
import { TAB_TYPES } from '../../constants';

const Org = lazy(() => import('./containers/Org'));
const Competitions = lazy(() => import('../results/containers/Competitions'));
const OrgTeams = lazy(() => import('./containers/OrgTeams'));
const OrgSeasons = lazy(() => import('../seasons/containers/OrgSeasons'));

export default function Team() {
  const { t } = useTranslation('organization');
  const tabs: ITab[] = [
    {
      label: t('TABS.COMPETITIONS'),
      component: <Competitions />,
    },
    {
      label: t('TABS.TEAMS'),
      component: <OrgTeams />,
    },
    {
      label: t('TABS.HISTORY'),
      component: <OrgSeasons />,
    },
  ];

  return (
    <PageHeader title={t('PAGES.ORG')}>
      <>
        <Org />
        <CustomTabs type={TAB_TYPES.RESULTS} tabs={tabs} level="primary" />
      </>
    </PageHeader>
  );
}
