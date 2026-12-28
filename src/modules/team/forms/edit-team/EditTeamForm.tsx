import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledTextInput,
  ControlledDateInput,
  ControlledSelectInput,
  ControlledColorInput,
  ControlledSwitchInput,
} from '../../../../components';
import { CustomGridContainer, CustomGridItem } from '../../../../components/grids';
import { useNationality } from '../../../../hooks';
import { TApolloError } from '../../../../types/apollo';
import { surfaceOptions } from '../../constants';
import { requiredFields } from '../add-team/schema';
import { EditTeamSchema, type EditTeamFormData } from './schema';

interface Props {
  onSubmit: (data: EditTeamFormData) => void;
  defaultValues: EditTeamFormData;
  loading: boolean;
  error?: TApolloError;
}

export default function EditTeamForm({ onSubmit, defaultValues, loading, error }: Props) {
  const { nationalityOptions } = useNationality();
  const { t } = useTranslation('team');
  const {
    handleSubmit,
    control,
    formState: { isValid, isDirty },
    reset,
  } = useForm<EditTeamFormData>({
    defaultValues,
    resolver: zodResolver(EditTeamSchema),
    mode: 'onChange',
  });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      submitBtn={{ disabled: !isDirty || !isValid }}
      onReset={() => reset(defaultValues)}
      loading={loading}
      error={error}
    >
      <ControlledTextInput
        control={control}
        name="teamName"
        label={t('FORMS.LABELS.TEAM_NAME')}
        required={requiredFields.teamName}
      />
      <ControlledDateInput
        control={control}
        name="yearFounded"
        label={t('FORMS.LABELS.YEAR_FOUNDED')}
        view="year"
        required={requiredFields.yearFounded}
      />
      <ControlledTextInput
        control={control}
        name="location"
        label={t('FORMS.LABELS.CITY')}
        required={requiredFields.location}
      />
      <ControlledSelectInput
        control={control}
        name="country"
        label={t('FORMS.LABELS.COUNTRY')}
        options={nationalityOptions}
        required={requiredFields.country}
      />
      <ControlledTextInput
        control={control}
        name="stadiumName"
        label={t('FORMS.LABELS.STADIUM.NAME')}
        required={requiredFields.stadiumName}
      />
      <ControlledTextInput
        control={control}
        name="stadiumLocation"
        label={t('FORMS.LABELS.STADIUM.LOCATION')}
        required={requiredFields.stadiumLocation}
        multiline
      />
      <CustomGridContainer>
        <CustomGridItem>
          <ControlledSelectInput
            control={control}
            options={surfaceOptions}
            name="stadiumSurface"
            label={t('FORMS.LABELS.STADIUM.SURFACE')}
            required={requiredFields.stadiumSurface}
          />
        </CustomGridItem>
        <CustomGridItem>
          <ControlledTextInput
            control={control}
            name="stadiumCapacity"
            label={t('FORMS.LABELS.STADIUM.CAPACITY')}
            required={requiredFields.stadiumCapacity}
          />
        </CustomGridItem>
      </CustomGridContainer>
      <CustomGridContainer>
        <CustomGridItem>
          <ControlledColorInput
            control={control}
            name="homeShirt"
            label={t('FORMS.LABELS.KIT.HOME.SHIRT')}
            required={requiredFields.homeShirt}
          />
        </CustomGridItem>
        <CustomGridItem>
          <ControlledColorInput
            control={control}
            name="homeShorts"
            label={t('FORMS.LABELS.KIT.HOME.SHORTS')}
            required={requiredFields.homeShorts}
          />
        </CustomGridItem>
      </CustomGridContainer>
      <CustomGridContainer>
        <CustomGridItem>
          <ControlledColorInput
            control={control}
            name="awayShirt"
            label={t('FORMS.LABELS.KIT.AWAY.SHIRT')}
            required={requiredFields.awayShirt}
          />
        </CustomGridItem>
        <CustomGridItem>
          <ControlledColorInput
            control={control}
            name="awayShorts"
            label={t('FORMS.LABELS.KIT.AWAY.SHORTS')}
            required={requiredFields.awayShorts}
          />
        </CustomGridItem>
      </CustomGridContainer>

      <ControlledColorInput
        control={control}
        name="kitsBackground"
        label={t('FORMS.LABELS.KIT.BACKGROUND')}
        required={requiredFields.kitsBackground}
        helperText={t('FORMS.HELPERS.KIT.BACKGROUND')}
      />
      <ControlledSwitchInput
        name="isActive"
        label={t('FORMS.LABELS.IS_ACTIVE')}
        control={control}
      />
    </FormContainer>
  );
}
