import { HistoryItemDetails } from '../../../components/composed';
import { T_FETCH_AWARD } from '../graphql';

interface Props {
  data?: T_FETCH_AWARD;
  loading: boolean;
  seasonName?: string;
}

export default function AwardView({ data, loading, seasonName }: Props) {
  const { winners, comment, awardName, awardValue } = data?.award || {};
  const winnerNames = winners?.map(winner => winner.name).join(', ');

  return (
    <HistoryItemDetails
      icon="trophy"
      iconColor="gold"
      header={awardName || ''}
      subHeader={[winnerNames, seasonName].filter(Boolean).join(' - ')}
      comment={comment || ''}
      commentValue={awardValue || ''}
      loading={loading}
    />
  );
}
