import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../../components';
import { APP_ICONS, AppIcon } from '../../../components/icons';
import { TextList } from '../../../components/lists';
import { TTiebreaker } from '../constants';
import UpdateCompConfig from '../forms/competition-configs/UpdateCompConfig';
import { T_FETCH_ORG_SEASON } from '../graphql';
import SeasonConfigTeams from './SeasonConfigTeams';

interface Props {
  season: T_FETCH_ORG_SEASON['orgSeason'];
  competitionId: string;
  seasonQueryId?: string;
}

export default function SeasonConfig({ season, competitionId, seasonQueryId }: Props) {
  const { t } = useTranslation('seasons');
  const config = season.competitionConfigs?.find(item => item.competitionId._id === competitionId);
  if (!config) return null;

  const {
    priority,
    rounds,
    tiebreaker,
    relegationPositions,
    promotionPositions,
    splitIndexes,
    teams,
  } = config;
  const isValid = rounds && +rounds > 0 && teams && teams.length > 0;
  const isCup = config.type === 'Cup';
  const tiebreakerLabel =
    tiebreaker === TTiebreaker.HEAD_TO_HEAD
      ? t('CONFIG.HEAD_TO_HEAD')
      : tiebreaker === TTiebreaker.PENALTIES
        ? t('CONFIG.PENALTIES')
        : t('CONFIG.GOAL_DIFFERENCE');
  const compLinks = [
    { label: t('CONFIG.PRIORITY'), value: priority || '-' },
    { label: t('CONFIG.TYPE'), value: isCup ? t('CONFIG.CUP') : t('CONFIG.LEAGUE') },
    {
      label: t('CONFIG.ROUNDS'),
      value: rounds || <AppIcon icon={APP_ICONS.DISPUTED} color="warning" />,
    },
    { label: t('CONFIG.TIEBREAKER'), value: tiebreakerLabel },
    ...(!isCup
      ? [
          {
            label: t('CONFIG.RELEGATION'),
            value: relegationPositions?.length ? relegationPositions.join(', ') : '-',
          },
          {
            label: t('CONFIG.PROMOTION'),
            value: promotionPositions?.length ? promotionPositions.join(', ') : '-',
          },
          { label: t('CONFIG.SPLIT'), value: splitIndexes?.length ? splitIndexes.join(', ') : '-' },
        ]
      : []),
  ];

  return (
    <SectionContainer
      title={t('TABS.CONFIGURATION')}
      subtitle={season.name}
      type={isValid ? 'form' : 'warning'}
      secondaryAction={
        isValid ? (
          <AppIcon icon={APP_ICONS.CHECK} color="success" />
        ) : (
          <AppIcon icon={APP_ICONS.DISPUTED} color="warning" />
        )
      }
    >
      <UpdateCompConfig
        seasonId={season._id}
        seasonQueryId={seasonQueryId}
        competitionName={config.competitionId.name}
        competitionId={competitionId}
        existingConfig={config}
        numberOfTeams={season.teamIds.length}
        numberOfCompetitions={season.competitionConfigs?.length || 0}
        seasonTeamIds={season.teamIds}
        seasonCompetitionConfigs={season.competitionConfigs || []}
      />
      <TextList data={compLinks} />
      <SeasonConfigTeams teams={teams} isCup={isCup} />
    </SectionContainer>
  );
}
