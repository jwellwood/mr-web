import { useTranslation } from 'react-i18next';
import { CustomTypography, NoDataText, SectionContainer } from '../../../components';
import { ImageAvatar } from '../../../components/avatars';
import { CustomStack } from '../../../components/grids';
import { LinksList, type IListItem } from '../../../components/lists';
import { CustomTabs, ITab } from '../../../components/tabs';
import { IMAGE_TYPE, TAB_TYPES } from '../../../constants';
import AdminTeam from '../../admin/containers/AdminTeam';
import { T_FETCH_ORG_TEAMS } from '../graphql';
import KitDisplay from './KitDisplay';

interface Props {
  teams: T_FETCH_ORG_TEAMS['teams'];
  isOrgAdmin?: boolean;
}

export default function OrgTeamsList({ teams, isOrgAdmin = false }: Props) {
  const { t } = useTranslation('organization');
  const activeTeams = teams.filter(team => team.isActive);
  const inactiveTeams = teams.filter(team => !team.isActive);
  const adminAction = (team: T_FETCH_ORG_TEAMS['teams'][number]) => {
    return (
      <AdminTeam
        teamId={team._id}
        opener={
          <CustomTypography bold color="primary" size="xs" role="button">
            {t('BUTTONS.ADMIN')}
          </CustomTypography>
        }
      />
    );
  };

  const activeLinks: IListItem[] = activeTeams.map(team => {
    return {
      avatar: <ImageAvatar imageUrl={team.teamBadge?.url} fallbackIcon={IMAGE_TYPE.BADGE} />,
      label: team.teamName,
      link: `team/${team._id}`,
      styles: isOrgAdmin
        ? { background: 'transparent', paddingTop: 0, paddingBottom: 0, paddingRight: '48px' }
        : undefined,
      value: (
        <CustomStack direction="row">
          <KitDisplay team={team} />
          {isOrgAdmin && adminAction(team)}
        </CustomStack>
      ),
    };
  });

  const inactiveLinks: IListItem[] = inactiveTeams.map(team => {
    return {
      label: team.teamName,
      link: `team/${team._id}`,
      value: isOrgAdmin ? adminAction(team) : undefined,
    };
  });
  const tabs: ITab[] = [
    {
      label: t('TABS.ACTIVE'),
      component: activeLinks.length ? (
        <LinksList links={activeLinks} />
      ) : (
        <NoDataText>{t('MESSAGES.NO_ACTIVE_TEAMS')}</NoDataText>
      ),
    },
    {
      label: t('TABS.INACTIVE'),
      component: inactiveLinks.length ? (
        <LinksList links={inactiveLinks} />
      ) : (
        <NoDataText>{t('MESSAGES.NO_INACTIVE_TEAMS')}</NoDataText>
      ),
    },
  ];

  return (
    <SectionContainer>
      <CustomTabs type={TAB_TYPES.ORG_TEAMS} tabs={tabs} level="secondary" />
    </SectionContainer>
  );
}
