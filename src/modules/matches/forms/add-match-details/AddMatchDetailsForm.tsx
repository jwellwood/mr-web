import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledDateInput,
  ControlledSelectInput,
  ControlledSwitchInput,
  type ISelectOptions,
  SectionContainer,
} from '../../../../components';
import { TApolloError } from '../../../../types/apollo';
import { getNumberOptions } from '../../../../utils';
import AddMatchDetailsSchema, {
  AddMatchDetailsFormInput,
  AddMatchDetailsFormValues,
  requiredFields,
} from './schema';

interface Props {
  onSubmit: (data: AddMatchDetailsFormValues) => void;
  defaultValues: AddMatchDetailsFormValues;
  seasonOptions: ISelectOptions[];
  opponentOptions: ISelectOptions[];
  competitionOptions: ISelectOptions[];
  loading: boolean;
  error?: TApolloError;
}

export default function AddMatchDetailsForm({
  onSubmit,
  defaultValues,
  seasonOptions,
  opponentOptions,
  competitionOptions,
  loading,
  error,
}: Props) {
  const { t } = useTranslation('matches');
  const decisionOptions = [
    { label: '', value: '' },
    { label: t('FORMS.OPTIONS.DECISION.EXTRA_TIME'), value: 'EXTRA_TIME' },
    { label: t('FORMS.OPTIONS.DECISION.PENALTIES'), value: 'PENALTIES' },
  ];
  const winnerSideOptions = [
    { label: '', value: '' },
    { label: t('FORMS.OPTIONS.WINNER_SIDE.HOME'), value: 'HOME' },
    { label: t('FORMS.OPTIONS.WINNER_SIDE.AWAY'), value: 'AWAY' },
  ];
  const {
    handleSubmit,
    control,
    clearErrors,
    setValue,
    formState: { isValid },
    reset,
  } = useForm<AddMatchDetailsFormInput, unknown, AddMatchDetailsFormValues>({
    defaultValues,
    resolver: zodResolver(AddMatchDetailsSchema),
    mode: 'onChange',
  });

  const currentCompetitionId = useWatch({ control, name: 'competitionId' });
  const currentValues = useWatch({ control });
  const isCup = useMemo(
    () =>
      competitionOptions
        .find(option => String(option.value) === String(currentCompetitionId))
        ?.meta?.competitionType?.toString()
        .toLowerCase() === 'cup',
    [competitionOptions, currentCompetitionId]
  );
  const showCupOutcomeFields =
    isCup && String(currentValues.teamGoals) === String(currentValues.opponentGoals);

  useEffect(() => {
    if (showCupOutcomeFields) return;
    setValue('decision', undefined, { shouldDirty: false, shouldValidate: false });
    setValue('winnerSide', undefined, { shouldDirty: false, shouldValidate: false });
    clearErrors(['decision', 'winnerSide']);
  }, [clearErrors, setValue, showCupOutcomeFields]);

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      onReset={() => reset(defaultValues)}
      submitBtn={{
        text: t('FORMS.BUTTONS.NEXT'),
        disabled: !isValid,
        confirm: { show: false },
      }}
      loading={loading}
      error={error}
    >
      <ControlledDateInput
        control={control}
        name="date"
        label={t('FORMS.LABELS.DATE')}
        disableFuture={false}
        required={requiredFields.date}
      />
      <ControlledSelectInput
        control={control}
        name="seasonId"
        label={t('FORMS.LABELS.SEASON')}
        options={seasonOptions}
        required={requiredFields.seasonId}
      />
      <ControlledSelectInput
        control={control}
        name="competitionId"
        label={t('FORMS.LABELS.COMPETITION')}
        options={competitionOptions}
        required={requiredFields.competitionId}
      />
      <ControlledSwitchInput control={control} name="isHome" label={t('FORMS.LABELS.IS_HOME')} />

      <ControlledSelectInput
        control={control}
        name="opponentId"
        label={t('FORMS.LABELS.OPPONENT')}
        options={opponentOptions}
        required={requiredFields.opponentId}
      />

      <ControlledSelectInput
        control={control}
        name="teamGoals"
        label={t('FORMS.LABELS.GOALS_SCORED')}
        options={getNumberOptions(99)}
        required={requiredFields.teamGoals}
      />
      <ControlledSelectInput
        control={control}
        name="opponentGoals"
        label={t('FORMS.LABELS.GOALS_CONCEDED')}
        options={getNumberOptions(99)}
        required={requiredFields.opponentGoals}
      />
      <SectionContainer type="info">
        <ControlledSwitchInput
          control={control}
          name="isForfeit"
          label={t('FORMS.LABELS.IS_FORFEIT')}
        />
        {showCupOutcomeFields ? (
          <>
            <ControlledSelectInput
              control={control}
              name="decision"
              label={t('FORMS.LABELS.DECISION')}
              options={decisionOptions}
              required={requiredFields.decision}
            />
            <ControlledSelectInput
              control={control}
              name="winnerSide"
              label={t('FORMS.LABELS.WINNER_SIDE')}
              options={winnerSideOptions}
              required={requiredFields.winnerSide}
            />
          </>
        ) : null}
      </SectionContainer>
    </FormContainer>
  );
}
