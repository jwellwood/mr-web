import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledSelectInput,
  ControlledSwitchInput,
} from '../../../../components';
import type { ISelectOptions } from '../../../../components';
import { usePositionOptions } from '../../../../hooks';
import { TApolloError } from '../../../../types/apollo';
import { getNumberOptions } from '../../../../utils';
import AddMatchPlayerStatsSchema, {
  AddMatchPlayerStatsFormValues,
  AddMatchPlayerStatsFormInput,
  requiredFields,
} from './schema';

interface Props {
  onSubmit: (data: AddMatchPlayerStatsFormValues) => void;
  defaultValues: AddMatchPlayerStatsFormValues;
  goalOptions: ISelectOptions[];
  concededOptions: ISelectOptions[];
  loading: boolean;
  error?: TApolloError;
}

export default function AddMatchPlayerStatsForm({
  onSubmit,
  defaultValues,
  goalOptions,
  concededOptions,
  loading,
  error,
}: Props) {
  const { t } = useTranslation('matches');
  const positionOptions = usePositionOptions();
  const {
    handleSubmit,
    control,
    formState: { isValid },
    reset,
  } = useForm<AddMatchPlayerStatsFormInput, unknown, AddMatchPlayerStatsFormValues>({
    defaultValues,
    resolver: zodResolver(AddMatchPlayerStatsSchema),
  });

  const goalsScored = useWatch({ control, name: 'goals' }) as number;
  const goalsConceded = useWatch({ control, name: 'conceded' }) as number;

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      onReset={() => reset(defaultValues)}
      submitBtn={{
        text: t('FORMS.BUTTONS.ADD'),
        disabled: !isValid,
        confirm: { show: false },
      }}
      loading={loading}
      error={error}
    >
      <ControlledSwitchInput
        control={control}
        name="isStarter"
        label={t('FORMS.LABELS.IS_STARTER')}
      />
      <ControlledSelectInput
        control={control}
        name="matchPosition"
        label={t('FORMS.LABELS.POSITION')}
        options={positionOptions}
        required={requiredFields.matchPosition}
      />
      <ControlledSelectInput
        control={control}
        name="goals"
        label={t('FORMS.LABELS.GOALS')}
        options={goalOptions}
        required={requiredFields.goals}
      />
      <ControlledSelectInput
        control={control}
        name="pensScored"
        label={t('FORMS.LABELS.PENS_SCORED')}
        options={goalsScored ? getNumberOptions(goalsScored, 0) : []}
        disabled={+goalsScored === 0}
        required={requiredFields.pensScored}
        helperText={goalsScored ? t('FORMS.HELPERS.PENS_SCORED') : ''}
      />
      <ControlledSelectInput
        control={control}
        name="assists"
        label={t('FORMS.LABELS.ASSISTS')}
        options={goalOptions}
        required={requiredFields.assists}
      />
      <ControlledSelectInput
        control={control}
        name="ownGoals"
        label={t('FORMS.LABELS.OWN_GOALS')}
        options={concededOptions}
        required={requiredFields.ownGoals}
      />
      <ControlledSelectInput
        control={control}
        name="pensMissed"
        label={t('FORMS.LABELS.PENS_MISSED')}
        options={getNumberOptions(10)}
        required={requiredFields.pensMissed}
      />
      <ControlledSelectInput
        control={control}
        name="pensSaved"
        label={t('FORMS.LABELS.PENS_SAVED')}
        options={getNumberOptions(10)}
        required={requiredFields.pensSaved}
      />
      <ControlledSelectInput
        control={control}
        name="conceded"
        label={t('FORMS.LABELS.CONCEDED')}
        options={concededOptions}
        required={requiredFields.conceded}
      />
      <ControlledSelectInput
        control={control}
        name="yellowCards"
        label={t('FORMS.LABELS.YELLOW_CARDS')}
        options={getNumberOptions(2, 0)}
        required={requiredFields.yellowCards}
      />
      <ControlledSwitchInput control={control} name="mvp" label={t('FORMS.LABELS.IS_MVP')} />
      <ControlledSwitchInput control={control} name="redCard" label={t('FORMS.LABELS.RED_CARD')} />
      <ControlledSwitchInput
        control={control}
        name="cleanSheet"
        label={t('FORMS.LABELS.CLEAN_SHEET')}
        disabled={+goalsConceded !== 0}
      />
    </FormContainer>
  );
}
