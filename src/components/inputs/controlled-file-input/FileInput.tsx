import { ChangeEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import CustomButton from '../../buttons/custom-button/CustomButton';
import { CustomTypography } from '../../typography';
import FormErrorMessage from '../form-error-message/FormErrorMessage';
import { TypedFormError } from '../types';

interface Props {
  inputName: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  errors?: TypedFormError[];
  accept?: string;
  fileName?: string;
}

export default function FileInput({ inputName, onChange, errors, accept, fileName }: Props) {
  const { t } = useTranslation('components');
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        name={inputName}
        accept={accept}
        onChange={onChange}
        style={{ display: 'none' }}
      />
      <CustomButton textColor="success" onClick={() => inputRef.current?.click()}>
        {t('BUTTONS.CHOOSE_FILE')}
      </CustomButton>
      {fileName && (
        <CustomTypography bold color="label">
          {fileName}
        </CustomTypography>
      )}

      {errors && errors.length ? <FormErrorMessage error={errors[0]} /> : null}
    </>
  );
}
