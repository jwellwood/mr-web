import type { TFunction } from 'i18next';
import { LINK_TYPE } from '../../../constants';

export const getTeamAdminLinks = (t: TFunction<'team'>) => [
  { label: t('LINKS.ADD_MATCH'), type: LINK_TYPE.ADD, link: 'add_match' },
];
