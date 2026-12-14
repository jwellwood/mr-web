import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../../components';
import { APP_ICONS, AppIcon } from '../../../components/icons';
import { TextList, type IListItem } from '../../../components/lists';
import { CustomTypography } from '../../../components/typography';
import { TTiebreaker } from '../../seasons/constants';
import type { T_FETCH_ORG_SEASON } from '../../seasons/graphql';
import { T_FETCH_COMPETITION } from '../graphql';

interface Props {
  competition?: T_FETCH_COMPETITION['competition'];
  competitionId: string;
  season?: T_FETCH_ORG_SEASON['orgSeason'];
}

export default function CompetitionDetails({ competition, competitionId, season }: Props) {
  const { t } = useTranslation(['competitions', 'seasons']);
  if (!competition) {
    return (
      <CustomTypography size="md" color="label">
        {t('competitions:NO_DATA.COMPETITION_DATA')}
      </CustomTypography>
    );
  }
  const config = season?.competitionConfigs?.find(item => item.competitionId._id === competitionId);
  const isCup = config?.type === 'Cup';
  const tiebreakerLabel =
    config?.tiebreaker === TTiebreaker.HEAD_TO_HEAD
      ? t('seasons:CONFIG.HEAD_TO_HEAD')
      : config?.tiebreaker === TTiebreaker.PENALTIES
        ? t('seasons:CONFIG.PENALTIES')
        : isCup
          ? t('seasons:CONFIG.PENALTIES')
          : t('seasons:CONFIG.GOAL_DIFFERENCE');

  const data: IListItem[] = [
    {
      label: t('competitions:LIST.TYPE'),
      value: competition.competitionType,
    },
    {
      label: t('competitions:LIST.PLAYERS_PER_TEAM'),
      value: competition.playersPerTeam || '-',
    },
    {
      label: t('competitions:LIST.MATCH_LENGTH'),
      value: competition.matchMinutes || '-',
    },
  ];

  if (config) {
    data.push(
      {
        label: t('seasons:CONFIG.ROUNDS'),
        value: config.rounds || (
          <AppIcon icon={APP_ICONS.DISPUTED} color="warning" data-testid="missing-rounds-warning" />
        ),
      },
      { label: t('seasons:CONFIG.TIEBREAKER'), value: tiebreakerLabel }
    );
    if (config.splitIndexes?.length) {
      data.push({
        label: t('seasons:CONFIG.SPLIT'),
        value: config.splitIndexes.join(', '),
      });
    }
    if (config.promotionPositions?.length) {
      data.push({
        label: t('seasons:CONFIG.PROMOTION'),
        value: [...config.promotionPositions].sort((a, b) => a - b).join(', '),
      });
    }
    if (config.relegationPositions?.length) {
      data.push({
        label: t('seasons:CONFIG.RELEGATION'),
        value: [...config.relegationPositions].sort((a, b) => a - b).join(', '),
      });
    }
  }

  return (
    <SectionContainer title={season?.name}>
      <TextList data={data} />
    </SectionContainer>
  );
}
