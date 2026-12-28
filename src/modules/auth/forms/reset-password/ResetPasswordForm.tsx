import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormContainer, ControlledTextInput } from '../../../../components';
import { ResetPasswordFormData, ResetPasswordSchema, requiredFields } from './schema';

interface Props {
  onSubmit: (data: ResetPasswordFormData) => void;
  defaultValues: ResetPasswordFormData;
  loading: boolean;
}

export default function ResetPasswordForm({ onSubmit, defaultValues, loading }: Props) {
  const { t } = useTranslation('auth');
  const {
    handleSubmit,
    control,
    formState: { isValid },
  } = useForm<ResetPasswordFormData>({
    defaultValues,
    resolver: zodResolver(ResetPasswordSchema),
    mode: 'onChange',
  });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      loading={loading}
      submitBtn={{ confirm: { show: false }, disabled: !isValid }}
      minWidth={100}
      formSummary={t('FORMS.SUMMARY.RESET_PASSWORD')}
    >
      <ControlledTextInput
        control={control}
        name="password"
        label={t('FORMS.LABELS.NEW_PASSWORD')}
        isPassword={true}
        required={requiredFields.password}
      />
      <ControlledTextInput
        control={control}
        name="confirmPassword"
        isPassword={true}
        label={t('FORMS.LABELS.CONFIRM_NEW_PASSWORD')}
        required={requiredFields.confirmPassword}
      />
    </FormContainer>
  );
}
