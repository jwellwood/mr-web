import React from 'react';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '../..';
import CustomSkeleton from '../../loaders/custom-skeleton/CustomSkeleton';
import ConfirmationModal from '../../modals/confirmation-modal/ConfirmationModal';

interface ConfirmProps {
  show?: boolean;
  title?: string;
  content?: React.ReactNode;
}

interface Props {
  type?: 'button' | 'submit';
  children?: React.ReactNode;
  disabled?: boolean;
  onClick?: (ev?: React.FormEvent<HTMLButtonElement>) => void;
  loading?: boolean;
  confirm?: ConfirmProps;
}
export default function SubmitButton({
  children,
  disabled,
  loading,
  type = 'submit',
  onClick = () => {},
  confirm,
}: Props) {
  const { t } = useTranslation('components');
  const loadingComp = () => {
    return <CustomSkeleton variant="rectangular" height={'24px'} />;
  };

  if (loading) return loadingComp();

  const confirmEnabled = !!(confirm && confirm.show);

  const btnElement = (
    <CustomButton
      type={confirmEnabled ? 'button' : type}
      disabled={disabled}
      textColor={disabled ? 'secondary' : 'success'}
      onClick={confirmEnabled ? () => {} : onClick}
    >
      {children || t('BUTTONS.SUBMIT')}
    </CustomButton>
  );

  if (confirmEnabled) {
    const confirmProps = typeof confirm === 'object' ? confirm : {};
    return (
      <ConfirmationModal
        title={confirmProps.title ?? ''}
        loading={!!loading}
        onConfirm={() => {
          onClick();
        }}
        disabled={disabled}
        btn={btnElement}
      >
        {confirmProps.content}
      </ConfirmationModal>
    );
  }

  return btnElement;
}
