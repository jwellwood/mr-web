import type { TFunction } from 'i18next';
import { ColumnConfig } from '../../../../components';
import { APP_ICONS, AppIcon } from '../../../../components/icons';

export const columns = (t: TFunction): readonly ColumnConfig[] => [
  {
    id: 'competition',
    label: '',
    type: 'custom',
    styles: {
      sticky: true,
      align: 'left',
    },
  },
  {
    id: 'winner',
    label: (
      <span role="img" aria-label={t('TYPE.WINNER')}>
        <AppIcon icon={APP_ICONS.TROPHY} color="gold" size="24px" />
      </span>
    ),
    type: 'link',
    styles: {
      border: true,
    },
  },
  {
    id: 'runnerUp',
    label: (
      <span role="img" aria-label={t('TYPE.RUNNER_UP')}>
        <AppIcon icon={APP_ICONS.MEDAL} color="silver" size="24px" />
      </span>
    ),
    type: 'link',
  },
  { id: 'admin', label: '', type: 'custom' },
];
