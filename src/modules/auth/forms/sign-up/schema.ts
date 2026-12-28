import { z } from 'zod';
import i18n from '../../../../i18n/react-i18n';
import { getRequiredFields } from '../../../../utils';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: 'inputs', ...options });

export const SignUpSchema = z.object({
  username: z
    .string()
    .min(2, { message: t('VALIDATION.TOO_SMALL', { min: 2 }) })
    .max(20, { message: t('VALIDATION.TOO_LONG', { max: 20 }) }),
  email: z.email(t('VALIDATION.EMAIL.INVALID')).min(1, { message: t('VALIDATION.EMAIL.REQUIRED') }),
  password: z.string().min(6, { message: t('VALIDATION.TOO_SMALL', { min: 6 }) }),
  acceptTerms: z.boolean().refine(val => val === true, { message: t('VALIDATION.TERMS') }),
});

export const requiredFields = getRequiredFields(SignUpSchema);

export type SignUpFormData = z.infer<typeof SignUpSchema>;

export const signUpFormState: SignUpFormData = {
  username: '',
  email: '',
  password: '',
  acceptTerms: false,
};
