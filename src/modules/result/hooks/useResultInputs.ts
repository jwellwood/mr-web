import { useTranslation } from 'react-i18next';
import { useCustomParams } from '../../../hooks';
import { getNumberOptions } from '../../../utils';
import { getCupRoundLabel } from '../../results/helpers/getCupRoundLabel';
import useCompetitionConfig from '../../results/hooks/useCompetitionConfig';

export const useResultInputs = (currentCompetitionId: string, seasonId?: string) => {
  const { t } = useTranslation('results');
  const { orgSeasonId } = useCustomParams();
  const { competitionConfig, loading, error } = useCompetitionConfig(seasonId || orgSeasonId);

  const currentCompetitionConfig = competitionConfig?.find(
    config => config.id === currentCompetitionId
  );

  const competitionOptions = competitionConfig?.map(config => ({
    value: config.id,
    label: config.name,
  }));

  const isCup = currentCompetitionConfig?.type === 'Cup';

  const teamOptions = currentCompetitionConfig?.teams
    ? currentCompetitionConfig.teams.map(team => ({
        value: team.teamId._id,
        label: team.teamId.teamName,
      }))
    : [];

  const rounds = currentCompetitionConfig?.rounds || 0;
  const roundOptions = getNumberOptions(rounds, 1).map(option => ({
    value: option.value,
    label: isCup
      ? getCupRoundLabel(Number(option.value), rounds, t)
      : `${t('LABELS.ROUND')} ${option.label}`,
  }));

  const decisionOptions = [
    { label: '', value: '' },
    { label: t('FORMS.OPTIONS.DECISION.EXTRA_TIME'), value: 'EXTRA_TIME' },
    { label: t('FORMS.OPTIONS.DECISION.PENALTIES'), value: 'PENALTIES' },
  ];
  const winnerSideOptions = [
    { label: '', value: '' },
    { label: t('FORMS.OPTIONS.WINNER_SIDE.HOME'), value: 'HOME' },
    { label: t('FORMS.OPTIONS.WINNER_SIDE.AWAY'), value: 'AWAY' },
  ];

  return {
    loading,
    error,
    competitionOptions,
    teamOptions,
    roundOptions,
    decisionOptions,
    winnerSideOptions,
    isCup,
  };
};
