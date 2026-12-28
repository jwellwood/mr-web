import { TFunction } from 'i18next';

export const getCompetitionTypeOptions = (t: TFunction<'competitions'>) => [
  { label: t('FORMS.OPTIONS.LEAGUE'), value: 'League' },
  { label: t('FORMS.OPTIONS.CUP'), value: 'Cup' },
];
