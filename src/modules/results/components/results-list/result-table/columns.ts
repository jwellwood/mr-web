import { ColumnConfig } from '../../../../../components';

export const columns: readonly ColumnConfig[] = [
  {
    id: 'homeTeam',
    label: 'Home',
    type: 'link',
    styles: {
      width: 120,
      align: 'right',
      // border: true,
      color: 'data',
    },
  },

  {
    id: 'divider',
    label: '',
    type: 'link',
    styles: {
      width: 40,
      align: 'center',
      color: 'label',
      background: true,
      // border: true,
    },
  },

  {
    id: 'awayTeam',
    label: 'Away',
    type: 'link',
    styles: {
      width: 120,
      align: 'left',
      color: 'data',
      // border: true,
    },
  },
  {
    id: 'status',
    label: '',
    type: 'link',
    styles: {
      width: 15,
      align: 'center',
      color: 'data',
    },
  },
] as const;
