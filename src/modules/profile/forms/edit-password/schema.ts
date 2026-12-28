import { z } from 'zod';
import i18n from '../../../../i18n/react-i18n';
import { getRequiredFields } from '../../../../utils';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: 'inputs', ...options });

export const ChangePasswordSchema = z
  .object({
    password: z.string(),
    newPassword: z.string().min(6, t('VALIDATION.PASSWORD.NEW', { min: 6 })),
    confirmPassword: z.string().min(6, t('VALIDATION.PASSWORD.CONFIRM', { min: 6 })),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: t('VALIDATION.PASSWORD.NO_MATCH'),
  });

export const requiredFields = getRequiredFields(ChangePasswordSchema);

export type ChangePasswordFormData = z.infer<typeof ChangePasswordSchema>;

export const changePasswordFormState: ChangePasswordFormData = {
  password: '',
  newPassword: '',
  confirmPassword: '',
};
