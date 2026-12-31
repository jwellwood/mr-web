import { CustomTypography } from '../../../../../components';
import TiebreakerText from '../../../../../components/composed/TiebreakerText';
import { CustomStack } from '../../../../../components/grids';
import ResultStatus from '../../../../result/components/ResultStatus';
import { RESULT_STATUS } from '../../../../result/constants';
import { T_FETCH_RESULTS } from '../../../graphql';
import ResultScoreBox from '../ResultScoreBox';

export const rows = (results: T_FETCH_RESULTS['results'], orgId: string) => {
  const link = (resultId: string, orgSeasonId: string) =>
    `/org/${orgId}/org_season/${orgSeasonId}/result/${resultId}`;

  return results.map(result => {
    const homeWin = result.homeGoals! > result.awayGoals! || result.winnerSide === 'HOME';
    const awayWin = result.awayGoals! > result.homeGoals! || result.winnerSide === 'AWAY';

    const isPending = result.resultStatus === RESULT_STATUS.PENDING;

    return {
      homeTeam: {
        value: (
          <CustomTypography color={homeWin ? 'data' : 'label'} bold={homeWin}>
            {result?.homeTeam?.teamName}{' '}
            {result.decision && homeWin && (
              <TiebreakerText tiebreakType={result.decision} size="xs" />
            )}
          </CustomTypography>
        ),
        link: link(result._id, result.orgSeasonId._id),
      },

      divider: {
        value: isPending ? (
          <CustomTypography size="xs">{result.kickoffTime || '09:00'}</CustomTypography>
        ) : (
          <CustomStack direction="row">
            <ResultScoreBox resultStatus={result.resultStatus} goals={result.homeGoals!} />
            <CustomTypography color="label" bold>
              {result.resultStatus === RESULT_STATUS.CONFIRMED ? '-' : '?'}
            </CustomTypography>
            <ResultScoreBox resultStatus={result.resultStatus} goals={result.awayGoals!} />
          </CustomStack>
        ),
        link: link(result._id, result.orgSeasonId._id),
      },

      awayTeam: {
        value: (
          <CustomTypography color={awayWin ? 'data' : 'label'} bold={awayWin}>
            {result.decision && awayWin && (
              <TiebreakerText tiebreakType={result.decision} size="xs" />
            )}{' '}
            {result?.awayTeam?.teamName}
          </CustomTypography>
        ),
        link: link(result._id, result.orgSeasonId._id),
      },
      status: {
        value: <ResultStatus resultStatus={result.resultStatus} display="icon" />,
        link: link(result._id, result.orgSeasonId._id),
      },
    };
  });
};
