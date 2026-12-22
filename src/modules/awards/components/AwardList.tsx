import { STAT_ICONS, StatIcon } from '../../../components/icons';
import { LinksList, TextList, type IListItem } from '../../../components/lists';
import { CustomTypography } from '../../../components/typography';
import Award from '../containers/Award';
import { T_FETCH_AWARDS } from '../graphql';

interface Props {
  awards?: T_FETCH_AWARDS['awards'];
  loading: boolean;
  seasonId: string;
}

export default function AwardList({ awards, loading, seasonId }: Props) {
  if (loading && !awards) return <LinksList loading rows={5} />;

  return awards?.map(award => {
    const item: IListItem = {
      icon: <StatIcon icon={STAT_ICONS.MVP} />,
      label: (
        <CustomTypography bold size="xs" color="label">
          {award.awardName}
        </CustomTypography>
      ),
      secondary: (
        <>
          {award.winners?.map(winner => (
            <span
              key={typeof winner === 'object' ? winner._id : winner}
              style={{ display: 'block' }}
            >
              <CustomTypography color="data" bold size="sm">
                {typeof winner === 'object' ? winner.name : winner}
              </CustomTypography>
            </span>
          ))}
          {award.comment ? (
            <CustomTypography size="sm" bold color="label">
              {award.comment}
            </CustomTypography>
          ) : null}
        </>
      ),
      value: (
        <CustomTypography color="data" size="sm" bold>
          {award.awardValue || ''}
        </CustomTypography>
      ),
    };

    return (
      <Award
        key={award._id}
        awardId={award._id}
        seasonId={seasonId}
        buttonElement={
          <div style={{ width: '100%' }}>
            <TextList data={[item]} />
          </div>
        }
      />
    );
  });
}
