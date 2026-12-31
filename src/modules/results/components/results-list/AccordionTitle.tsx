import { useTranslation } from 'react-i18next';
import { CustomTypography, SectionContainer } from '../../../../components';
import { CustomStack } from '../../../../components/grids';
import { AppIcon } from '../../../../components/icons';
import { T_FETCH_RESULTS } from '../../graphql';
import { getCupRoundLabel } from '../../helpers/getCupRoundLabel';
import useCompetitionConfig from '../../hooks/useCompetitionConfig';

interface Props {
  gameWeek: string;
  gwResults: T_FETCH_RESULTS['results'];
  statusCounts?: { pending: number; disputed: number; submitted: number };
}

export default function AccordionTitle({ gameWeek, gwResults, statusCounts }: Props) {
  const { t } = useTranslation('results');
  const { competitionConfig } = useCompetitionConfig(gwResults[0].orgSeasonId._id);

  const currentCompConfig = competitionConfig?.find(c => c.id === gwResults[0].competitionId._id);
  const isCup = currentCompConfig?.type === 'Cup';
  const totalRounds = currentCompConfig?.rounds;
  const nonByeGames = gwResults.filter(r => !r.isBye);
  const listData = statusCounts
    ? [
        { icon: 'pending' as const, color: 'warning', value: statusCounts.pending },
        { icon: 'disputed' as const, color: 'error', value: statusCounts.disputed },
        { icon: 'submitted' as const, color: 'info', value: statusCounts.submitted },
      ].filter(item => item.value > 0)
    : [];

  return (
    <CustomStack direction="row" justify="space-between">
      <CustomStack direction="row" justify="flex-start" spacing={1} divider>
        <CustomTypography color="data" bold>
          {isCup
            ? `${getCupRoundLabel(Number(gameWeek), totalRounds ?? 0, t)} `
            : `${t('LABELS.ROUND')} ${gameWeek} `}{' '}
        </CustomTypography>
        <CustomTypography color="label">
          {`${nonByeGames.length} ${t('LABELS.GAME')}${nonByeGames.length !== 1 ? 's' : ''}`}
        </CustomTypography>
      </CustomStack>
      {/* <div style={{ width: '100%' }}></div> */}
      {listData.length > 0 && (
        <CustomStack direction="row" spacing={1} justify="flex-end">
          {listData.map(item => (
            <SectionContainer key={item.icon}>
              <CustomTypography color="data" bold>
                <AppIcon icon={item.icon} color={item.color} /> {item.value}
              </CustomTypography>
            </SectionContainer>
          ))}
        </CustomStack>
      )}
    </CustomStack>
  );
}
