import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ControlledSelectInput,
  ControlledSwitchInput,
  CustomButton,
  FormContainer,
} from '../../../../components';
import { FormModal } from '../../../../components/modals';
import { getNumberOptions } from '../../../../utils';
import { requiredFields } from '../result/schema';
import {
  type SubmitResultFormData,
  type SubmitResultFormInput,
  SubmitResultSchema,
} from './schema';

interface Props {
  onSubmit: (formData: SubmitResultFormData, close: () => void) => void;
  defaultValues: SubmitResultFormData;
  loading: boolean;
  homeTeamName?: string;
  awayTeamName?: string;
}

export default function SubmitResultForm({
  onSubmit,
  defaultValues,
  loading,
  homeTeamName,
  awayTeamName,
}: Props) {
  const { t } = useTranslation('results');
  const {
    handleSubmit,
    control,
    formState: { isValid },
    reset,
  } = useForm<SubmitResultFormInput, unknown, SubmitResultFormData>({
    defaultValues,
    resolver: zodResolver(SubmitResultSchema),
    mode: 'onChange',
  });

  return (
    <FormModal
      title={t('BUTTONS.SUBMIT_RESULT')}
      opener={<CustomButton>{t('BUTTONS.SUBMIT_RESULT')}</CustomButton>}
    >
      {close => (
        <FormContainer
          onSubmit={handleSubmit(data => onSubmit(data, close))}
          onReset={() => reset(defaultValues)}
          submitBtn={{ disabled: !isValid }}
          loading={loading}
        >
          <ControlledSelectInput
            control={control}
            name="homeGoals"
            label={`${homeTeamName} ${t('FORM.LABELS.GOALS')}`}
            options={getNumberOptions(99, 0)}
            required={requiredFields.homeGoals}
          />
          <ControlledSelectInput
            control={control}
            name="awayGoals"
            label={`${awayTeamName} ${t('FORM.LABELS.GOALS')}`}
            options={getNumberOptions(99, 0)}
            required={requiredFields.awayGoals}
          />
          <ControlledSwitchInput
            control={control}
            name="isForfeit"
            label={t('FORM.LABELS.FORFEIT')}
          />
        </FormContainer>
      )}
    </FormModal>
  );
}
