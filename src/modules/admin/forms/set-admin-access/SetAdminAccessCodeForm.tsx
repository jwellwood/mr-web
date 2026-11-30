import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ControlledTextInput, CustomButton, FormContainer } from '../../../../components';
import { CustomStack } from '../../../../components/grids';
import { FormModal } from '../../../../components/modals';
import { requiredFields, SetAdminAccessCodeData, SetAdminAccessCodeSchema } from './schema';

interface Props {
  onSubmit: (data: SetAdminAccessCodeData, close: () => void) => void;
  defaultValues: SetAdminAccessCodeData;
  loading: boolean;
}

export default function SetAdminAccessCodeForm({ onSubmit, defaultValues, loading }: Props) {
  const { t } = useTranslation('admin');
  const {
    handleSubmit,
    control,
    formState: { isDirty, isValid },
    reset,
  } = useForm<SetAdminAccessCodeData>({
    defaultValues,
    resolver: zodResolver(SetAdminAccessCodeSchema),
    mode: 'onChange',
  });

  return (
    <CustomStack>
      <FormModal
        title={t('BUTTONS.SET_ADMIN_ACCESS_CODE')}
        opener={<CustomButton color="tertiary">{t('BUTTONS.SET_ADMIN_ACCESS_CODE')}</CustomButton>}
      >
        {close => (
          <FormContainer
            onSubmit={handleSubmit(data => onSubmit(data, close))}
            onReset={() => reset(defaultValues)}
            submitBtn={{ disabled: !isDirty || !isValid }}
            loading={loading}
          >
            <ControlledTextInput
              control={control}
              name="accessCode"
              label={t('LABELS.ADMIN_ACCESS_CODE')}
              required={requiredFields.accessCode}
            />
          </FormContainer>
        )}
      </FormModal>
    </CustomStack>
  );
}
