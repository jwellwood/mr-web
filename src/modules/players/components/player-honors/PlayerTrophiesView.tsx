import { useTranslation } from 'react-i18next';
import { DataError, NoDataText, SectionContainer } from '../../../../components';
import { TApolloError } from '../../../../types/apollo';
import TrophyList from '../../../trophies/components/TrophyList';
import { T_FETCH_PLAYER_TROPHIES } from '../../graphql';
import { getTrophyListItem } from './getTrophyListItem';

interface Props {
  data?: T_FETCH_PLAYER_TROPHIES;
  loading: boolean;
  error?: TApolloError;
}

export default function PlayerTrophiesView({ data, loading, error }: Props) {
  const { t } = useTranslation('players');
  const winner = () =>
    data?.trophies.filter(trophy => trophy.isWinner).map(winner => getTrophyListItem(winner));
  const runnerUp = () =>
    data?.trophies.filter(trophy => !trophy.isWinner).map(runnerUp => getTrophyListItem(runnerUp));

  const renderContent = () => {
    if (data && data?.trophies.length === 0) {
      return <NoDataText>{t('NO_DATA.TROPHIES')}</NoDataText>;
    }
    return (
      <>
        <SectionContainer type="winner" subtitle={t('SECTIONS.WINNER')}>
          <TrophyList items={winner()} loading={loading} />
        </SectionContainer>
        <SectionContainer subtitle={t('SECTIONS.RUNNER_UP')}>
          <TrophyList items={runnerUp()} loading={loading} />
        </SectionContainer>
      </>
    );
  };

  return (
    <SectionContainer title={t('SECTIONS.TROPHIES')}>
      {error ? <DataError error={error} /> : renderContent()}
    </SectionContainer>
  );
}
