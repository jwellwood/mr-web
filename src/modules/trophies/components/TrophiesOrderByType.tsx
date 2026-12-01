import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../../components';
import { T_FETCH_TROPHIES } from '../graphql';
import { getTrophyListItemTeam } from '../helpers/getTrophyListItemTeam';
import TrophyList from './TrophyList';

interface Props {
  trophies?: T_FETCH_TROPHIES['trophies'];
}

export default function TrophiesOrderByType({ trophies }: Props) {
  const { t } = useTranslation('trophies');
  const winner = (trophies || [])
    .filter(trophy => trophy.isWinner)
    .map(trophy => getTrophyListItemTeam(trophy));
  const runnerUp = (trophies || [])
    .filter(trophy => !trophy.isWinner)
    .map(trophy => getTrophyListItemTeam(trophy));
  return (
    <>
      <SectionContainer subtitle={t('TYPE.WINNER')}>
        <TrophyList items={winner} />
      </SectionContainer>
      <SectionContainer subtitle={t('TYPE.RUNNER_UP')}>
        <TrophyList items={runnerUp} />
      </SectionContainer>
    </>
  );
}
