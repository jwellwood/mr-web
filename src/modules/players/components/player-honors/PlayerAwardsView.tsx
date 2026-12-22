import { useTranslation } from 'react-i18next';
import { CustomTypography, DataError, NoDataText, SectionContainer } from '../../../../components';
import { StatIcon } from '../../../../components/icons';
import { LinksList, TextList, type IListItem } from '../../../../components/lists';
import { TApolloError } from '../../../../types/apollo';
import Award from '../../../awards/containers/Award';
import { T_FETCH_AWARDS_BY_PLAYER } from '../../../awards/graphql';

interface Props {
  data?: T_FETCH_AWARDS_BY_PLAYER;
  loading: boolean;
  error?: TApolloError;
}

export default function PlayerAwardsView({ data, loading, error }: Props) {
  const { t } = useTranslation('players');
  const awardsData =
    data?.awards.map(award => {
      const item: IListItem = {
        icon: <StatIcon icon="mvp" />,
        label: (
          <CustomTypography color="data" bold size="xs">
            {award.awardName}
          </CustomTypography>
        ),
        value: (
          <CustomTypography color="data" bold size="xs">
            {award.season}
          </CustomTypography>
        ),
      };
      return (
        <Award
          key={award._id}
          awardId={award._id}
          seasonName={award.season}
          buttonElement={
            <div style={{ width: '100%' }}>
              <TextList data={[item]} />
            </div>
          }
        />
      );
    }) || [];

  const renderContent = () =>
    data && data?.awards.length === 0 ? (
      <NoDataText>{t('NO_DATA.AWARDS')}</NoDataText>
    ) : (
      <SectionContainer type={!loading && !!data?.awards.length ? 'winner' : undefined}>
        {loading && !data ? <LinksList loading /> : awardsData}
      </SectionContainer>
    );

  return (
    <SectionContainer title={t('SECTIONS.AWARDS')}>
      {error ? <DataError error={error} /> : renderContent()}
    </SectionContainer>
  );
}
