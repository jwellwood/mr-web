import { useEffect, useRef } from 'react';
import { CustomTypography, SectionContainer } from '../../../../components';
import { CustomAccordion } from '../../../../components/accordion';
import AdminButtonWrapper from '../../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { useAuth, useCustomParams } from '../../../../hooks';
import { parseDate } from '../../../../utils';
import BatchConfirmResults from '../../containers/BatchConfirmResults';
import EditGameweekResults from '../../containers/EditGameweekResults';
import { T_FETCH_RESULTS } from '../../graphql';
import { getResultStatusInGameweek } from '../../helpers/getResultStatusInGameweek';
import { isDateInPast } from '../../helpers/isDateInPast';
import AccordionTitle from './AccordionTitle';
import ByeGames from './ByeGames';
import ResultTable from './ResultTable';

interface Props {
  gameWeek: string;
  gwResults: T_FETCH_RESULTS['results'];
  isExpanded: boolean;
}

export default function AccordionSection({ gameWeek, gwResults, isExpanded }: Props) {
  const { orgId, orgSeasonId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [byeGames, nonByeGames] = gwResults.reduce(
    (acc, result) => {
      if (result.isBye) {
        acc[0].push(result);
      } else {
        acc[1].push(result);
      }
      return acc;
    },
    [[], []] as [T_FETCH_RESULTS['results'], T_FETCH_RESULTS['results']]
  );
  const counts = getResultStatusInGameweek(gwResults);
  const pastPendingCount = nonByeGames.filter(
    result =>
      (result.resultStatus == null ||
        String(result.resultStatus).toLowerCase().includes('pending')) &&
      result.date &&
      isDateInPast(result.date)
  ).length;
  useEffect(() => {
    if (isExpanded && scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isExpanded]);

  return (
    <div ref={scrollRef}>
      <CustomAccordion
        key={gameWeek}
        isExpanded={isExpanded}
        title={
          <AccordionTitle
            gameWeek={gameWeek}
            gwResults={gwResults}
            statusCounts={
              isOrgAuth
                ? {
                    pending: pastPendingCount,
                    disputed: counts.disputed,
                    submitted: counts.submitted,
                  }
                : undefined
            }
          />
        }
      >
        <>
          {isOrgAuth && (
            <AdminButtonWrapper>
              {(counts.submitted > 0 || counts.disputed > 0 || pastPendingCount > 0) && (
                <BatchConfirmResults results={gwResults} />
              )}
              <EditGameweekResults
                gameweekResults={gwResults}
                seasonQueryId={orgSeasonId || 'default'}
              />
            </AdminButtonWrapper>
          )}
          {Object.entries(
            nonByeGames.reduce<Record<string, typeof gwResults>>((acc, r) => {
              const key = (r?.date || '').split('T')[0] || 'unknown';
              if (!acc[key]) acc[key] = [] as typeof gwResults;
              acc[key].push(r);
              return acc;
            }, {})
          )
            // sort dates descending (newest first)
            .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
            .map(([dateKey, dateResults]) => (
              <SectionContainer
                type="form"
                key={`${gameWeek}-${dateKey}`}
                subtitle={
                  <CustomTypography bold size="xs" color="data">
                    {parseDate(dateKey)}
                  </CustomTypography>
                }
              >
                <ResultTable
                  results={[...dateResults].sort((a, b) =>
                    (a.kickoffTime || '09:00').localeCompare(b.kickoffTime || '09:00')
                  )}
                />
              </SectionContainer>
            ))}
          <ByeGames results={byeGames} />
        </>
      </CustomAccordion>
    </div>
  );
}
