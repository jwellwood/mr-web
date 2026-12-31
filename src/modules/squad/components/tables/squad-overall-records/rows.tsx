import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { CustomButton } from '../../../../../components';
import { PresentationModal } from '../../../../../components/modals';
import { T_FETCH_SQUAD_RECORDS_QUERY } from '../../../graphql';
import RecordPlayers from '../../squad-records/RecordPlayers';
import TopSquadRecordsTable from '../../squad-records/top-squad-records/TopSquadRecordsTable';

export const rows = (
  t: TFunction,
  data?: T_FETCH_SQUAD_RECORDS_QUERY
): { label: string; value: ReactNode; names: ReactNode; more: ReactNode }[] => {
  const { apps, goals, assists, mvp } = data?.stats || {
    apps: [{ value: 0, names: [] }],
    goals: [{ value: 0, names: [] }],
    assists: [{ value: 0, names: [] }],
    mvp: [{ value: 0, names: [] }],
  };

  const tableData = [
    {
      type: 'apps',
      label: t('RECORDS.MOST_APPS'),
      names: apps ? apps[0]?.names : [],
      value: apps ? apps[0]?.value : 0,
    },
    {
      type: 'goals',
      label: t('RECORDS.MOST_GOALS'),
      names: goals ? goals[0]?.names : [],
      value: goals ? goals[0]?.value : 0,
    },
    {
      type: 'assists',
      label: t('RECORDS.MOST_ASSISTS'),
      names: assists ? assists[0]?.names : [],
      value: assists ? assists[0]?.value : 0,
    },
    {
      type: 'mvp',
      label: t('RECORDS.MOST_MVP'),
      names: mvp ? mvp[0]?.names : [],
      value: mvp ? mvp[0]?.value : 0,
    },
  ] as const;

  return tableData.map(item => {
    return {
      label: item.label,
      value: item.value,
      names: <RecordPlayers names={item?.names || []} />,
      more: (
        <PresentationModal
          title={item.label}
          buttonElement={
            <CustomButton size="xs" textColor="primary" variant="text">
              Top 5
            </CustomButton>
          }
        >
          <TopSquadRecordsTable stats={data?.stats?.[item.type]} />
        </PresentationModal>
      ),
    };
  });
};
