import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  FormContainer,
  ControlledTextInput,
  ControlledSwitchInput,
  CustomTypography,
} from '../../../../components';
import { PresentationModal } from '../../../../components/modals';
import TermsOfUseContent from '../../components/terms/TermsOfUseContent';
import { requiredFields, SignUpSchema, type SignUpFormData } from './schema';

interface Props {
  onSubmit: (data: SignUpFormData) => void;
  defaultValues: SignUpFormData;
  loading: boolean;
}

export default function SignUpForm({ onSubmit, defaultValues, loading }: Props) {
  const { t } = useTranslation('auth');
  const {
    handleSubmit,
    control,
    formState: { isValid },
  } = useForm<SignUpFormData>({
    defaultValues,
    resolver: zodResolver(SignUpSchema),
    mode: 'onChange',
  });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      loading={loading}
      minWidth={100}
      submitBtn={{ confirm: { show: false }, disabled: !isValid }}
      formSummary={t('FORMS.SUMMARY.SIGN_UP')}
    >
      <ControlledTextInput
        control={control}
        name="username"
        label={t('FORMS.LABELS.USERNAME')}
        required={requiredFields.username}
      />
      <ControlledTextInput
        control={control}
        name="email"
        label={t('FORMS.LABELS.EMAIL')}
        required={requiredFields.email}
      />
      <ControlledTextInput
        control={control}
        name="password"
        isPassword={true}
        label={t('FORMS.LABELS.PASSWORD')}
        required={requiredFields.password}
      />
      <ControlledSwitchInput
        control={control}
        name="acceptTerms"
        label={
          <span>
            <PresentationModal
              title={t('FORMS.LABELS.TERMS')}
              buttonElement={
                <CustomTypography color="info" size="md" bold>
                  {t('FORMS.LABELS.ACCEPT_TERMS')}
                </CustomTypography>
              }
            >
              <TermsOfUseContent />
            </PresentationModal>
          </span>
        }
      />
    </FormContainer>
  );
}
