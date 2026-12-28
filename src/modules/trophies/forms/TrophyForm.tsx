import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledSelectInput,
  ControlledTextInput,
  ControlledSwitchInput,
  type ISelectOptions,
  ControlledDateInput,
} from '../../../components';
import { TApolloError } from '../../../types/apollo';
import {
  teamTrophyRequiredFields as requiredFields,
  TrophySchema,
  type TrophyFormData,
} from '../schema/team-trophy';

interface Props {
  onSubmit: (data: TrophyFormData) => void;
  defaultValues: TrophyFormData;
  seasonOptions: ISelectOptions[];
  loading: boolean;
  error?: TApolloError;
  hasOrgTrophy: boolean;
}

export default function TrophyForm({
  onSubmit,
  defaultValues,
  seasonOptions,
  loading,
  error,
  hasOrgTrophy,
}: Props) {
  const { t } = useTranslation('trophies');
  const {
    handleSubmit,
    control,
    formState: { isDirty, isValid },
    reset,
  } = useForm<TrophyFormData>({
    defaultValues,
    resolver: zodResolver(TrophySchema),
    mode: 'onChange',
  });

  const isFinal = useWatch({ control, name: 'isFinal' });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      onReset={() => reset(defaultValues)}
      submitBtn={{ disabled: !isValid || !isDirty }}
      loading={loading}
      error={error}
      formSummary={
        hasOrgTrophy ? t('FORMS.SUMMARY.MANAGED_BY_ORGANIZATION') : t('FORMS.SUMMARY.TEAM')
      }
    >
      {!hasOrgTrophy && (
        <>
          <ControlledTextInput
            control={control}
            name="name"
            disabled={hasOrgTrophy}
            label={t('FORMS.LABELS.NAME')}
            required={requiredFields.name}
          />
          <ControlledSelectInput
            control={control}
            name="seasonId"
            disabled={hasOrgTrophy}
            label={t('FORMS.LABELS.SEASON')}
            options={seasonOptions}
            required={requiredFields.seasonId}
          />
          <ControlledDateInput
            control={control}
            name="year"
            label={t('FORMS.LABELS.YEAR')}
            view="year"
            required={requiredFields.year}
            disabled={hasOrgTrophy}
          />
          <ControlledSwitchInput
            control={control}
            label={t('FORMS.LABELS.IS_WINNER')}
            name="isWinner"
            helperText={t('FORMS.HELPERS.IS_WINNER')}
            disabled={hasOrgTrophy}
          />
          <ControlledSwitchInput
            control={control}
            label={t('FORMS.LABELS.IS_FINAL')}
            name="isFinal"
            helperText={t('FORMS.HELPERS.IS_FINAL')}
            disabled={hasOrgTrophy}
          />
          {isFinal && (
            <ControlledTextInput
              control={control}
              name="opponent"
              label={t('FORMS.LABELS.OPPONENT')}
              required={requiredFields.opponent}
              disabled={hasOrgTrophy}
              helperText={t('FORMS.HELPERS.OPPONENT')}
            />
          )}
        </>
      )}

      <ControlledTextInput
        control={control}
        name="comment"
        label={t('FORMS.LABELS.COMMENT')}
        required={requiredFields.comment}
        multiline
      />
    </FormContainer>
  );
}
