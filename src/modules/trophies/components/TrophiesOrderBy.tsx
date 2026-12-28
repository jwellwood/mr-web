import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionContainer, SelectInput } from '../../../components';
import type { ISelectOptions } from '../../../components';
import { T_FETCH_TROPHIES } from '../graphql';
import { getTrophyListItemTeam } from '../helpers/getTrophyListItemTeam';
import TrophiesOrderByCompetition from './TrophiesOrderByCompetition';
import TrophiesOrderByType from './TrophiesOrderByType';
import TrophyList from './TrophyList';

interface Props {
  trophies?: T_FETCH_TROPHIES['trophies'];
  loading: boolean;
}

export default function TrophiesOrderBy({ trophies, loading }: Props) {
  const { t } = useTranslation('trophies');
  const [order, setOrder] = useState('date');
  const options: ISelectOptions[] = [
    { label: t('FILTERS.ORDER.DATE'), value: 'date' },
    { label: t('FILTERS.ORDER.COMPETITION'), value: 'competition' },
    { label: t('FILTERS.ORDER.TYPE'), value: 'trophyType' },
  ];

  const onChange = (event: { target: { value: string | number } }) => {
    setOrder(event.target.value as string);
  };

  const componentToRender = () => {
    switch (order) {
      case 'competition':
        return <TrophiesOrderByCompetition trophies={trophies} />;
      case 'trophyType':
        return <TrophiesOrderByType trophies={trophies} />;
      default:
        return (
          <TrophyList
            items={trophies?.map(item => getTrophyListItemTeam(item))}
            loading={loading}
            rows={15}
          />
        );
    }
  };

  return (
    <SectionContainer>
      <SelectInput
        inputName="trophiesOrder"
        label={t('FILTERS.ORDER.LABEL')}
        onChange={onChange}
        options={options}
        errors={[]}
        defaultValue={order}
      />
      {componentToRender()}
    </SectionContainer>
  );
}
