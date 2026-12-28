import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledDateInput,
  ControlledMultiSelectInput,
  ControlledSelectInput,
  ControlledTextInput,
  ControlledSwitchInput,
  type ISelectOptions,
} from '../../../../components';
import { CustomGridContainer, CustomGridItem } from '../../../../components/grids';
import { usePositionOptions } from '../../../../hooks';
import { TApolloError } from '../../../../types/apollo';
import { getNumberOptions } from '../../../../utils';
import { type PlayerFormData, PlayerSchema, requiredFields } from './schema';

interface Props {
  onSubmit: (data: PlayerFormData) => void;
  defaultValues: PlayerFormData;
  countryOptions: ISelectOptions[];
  seasonOptions: ISelectOptions[];
  loading: boolean;
  error?: TApolloError;
}

export default function PlayerForm({
  onSubmit,
  defaultValues,
  countryOptions,
  seasonOptions,
  loading,
  error,
}: Props) {
  const { t } = useTranslation('players');
  const positionOptions = usePositionOptions();
  const { handleSubmit, control, reset } = useForm<PlayerFormData>({
    defaultValues: defaultValues as PlayerFormData,
    resolver: zodResolver(PlayerSchema),
    mode: 'onChange',
  });

  const isHallOfFame = useWatch({ control, name: 'isHallOfFame' });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      onReset={() => reset(defaultValues)}
      loading={loading}
      error={error}
    >
      <ControlledTextInput
        control={control}
        name="name"
        label={t('FORMS.LABELS.NAME')}
        required={requiredFields.name}
      />
      <ControlledSelectInput
        control={control}
        name="nationality"
        label={t('FORMS.LABELS.NATIONALITY')}
        options={countryOptions}
        required={requiredFields.nationality}
      />
      <CustomGridContainer direction="row">
        <CustomGridItem>
          <ControlledDateInput
            control={control}
            name="dateOfBirth"
            label={t('FORMS.LABELS.DATE_OF_BIRTH')}
            required={requiredFields.dateOfBirth}
          />
        </CustomGridItem>
        <CustomGridItem>
          <ControlledDateInput
            control={control}
            name="yearJoined"
            label={t('FORMS.LABELS.YEAR_JOINED')}
            required={requiredFields.yearJoined}
            view="year"
          />
        </CustomGridItem>
      </CustomGridContainer>
      <CustomGridContainer direction="row">
        <CustomGridItem>
          <ControlledSelectInput
            control={control}
            name="position"
            label={t('FORMS.LABELS.POSITION')}
            required={requiredFields.position}
            options={positionOptions}
          />
        </CustomGridItem>
        <CustomGridItem>
          <ControlledSelectInput
            control={control}
            name="squadNumber"
            label={t('FORMS.LABELS.SQUAD_NUMBER')}
            required={requiredFields.squadNumber}
            options={getNumberOptions(99)}
          />
        </CustomGridItem>
      </CustomGridContainer>
      <ControlledMultiSelectInput
        control={control}
        name="seasonIds"
        options={seasonOptions}
        label={t('FORMS.LABELS.SEASONS')}
        required={requiredFields.seasonIds}
      />
      <ControlledSwitchInput
        control={control}
        name="isCaptain"
        label={t('FORMS.LABELS.IS_CAPTAIN')}
      />
      <ControlledSwitchInput
        control={control}
        name="isViceCaptain"
        label={t('FORMS.LABELS.IS_VICE_CAPTAIN')}
      />
      <ControlledSwitchInput
        control={control}
        name="isHallOfFame"
        label={t('FORMS.LABELS.IS_HALL_OF_FAME')}
      />
      {isHallOfFame && (
        <ControlledTextInput
          control={control}
          name="description"
          label={t('FORMS.LABELS.DESCRIPTION')}
          helperText={t('FORMS.HELPERS.DESCRIPTION')}
          required={requiredFields.description}
        />
      )}
    </FormContainer>
  );
}
