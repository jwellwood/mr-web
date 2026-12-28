import { z } from 'zod';
import i18n from '../../../../i18n/react-i18n';
import { getRequiredFields } from '../../../../utils';
import { zodDate } from '../../../../utils/dev/zodDate';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: 'inputs', ...options });

export const EditProfileSchema = z.object({
  username: z
    .string()
    .min(2, { message: t('VALIDATION.TOO_SMALL', { min: 2 }) })
    .max(20, { message: t('VALIDATION.TOO_LONG', { max: 20 }) }),
  email: z.email(t('VALIDATION.EMAIL.INVALID')).min(1, { message: t('VALIDATION.EMAIL.REQUIRED') }),
  dateOfBirth: zodDate(true),
  nationality: z.string().optional(),
});

export const requiredFields = getRequiredFields(EditProfileSchema);

export type EditProfileFormData = z.infer<typeof EditProfileSchema>;
