import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TApolloError } from '../../../types/apollo';
import ImageAvatar from '../../avatars/image-avatar/ImageAvatar';
import { CustomButton } from '../../buttons';
import AdminButtonWrapper from '../../buttons/admin-buttons/AdminButtonWrapper';
import { CustomGridContainer, CustomStack } from '../../grids';
import { AppIconType } from '../../icons';
import { ControlledFileInput } from '../../inputs';
import ConfirmationModal from '../../modals/confirmation-modal/ConfirmationModal';
import FormContainer from '../form-container/FormContainer';

interface Props {
  imageUrl?: string;
  setImageUrl: React.Dispatch<React.SetStateAction<string | null>>;
  onSubmit: (data: { imageFile: File | null }) => void;
  currentUrl?: string;
  removeImage: () => void;
  loading: boolean;
  error?: TApolloError;
  fallbackIcon: AppIconType;
}

export default function ImageForm({
  imageUrl,
  setImageUrl,
  onSubmit,
  currentUrl,
  removeImage,
  loading,
  error,
  fallbackIcon,
}: Props) {
  const { t } = useTranslation('components');
  const { handleSubmit, control, reset } = useForm({
    defaultValues: {
      imageFile: null,
    },
  });

  const resetImage = useCallback(() => {
    reset();
    setImageUrl('default');
  }, [reset, setImageUrl]);

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      loading={loading}
      error={error}
      submitBtn={{ disabled: currentUrl === imageUrl }}
    >
      <CustomGridContainer>
        <CustomStack spacing={4}>
          <ImageAvatar
            imageUrl={imageUrl}
            size="150px"
            fallbackIcon={fallbackIcon}
            iconSize="100px"
            centered
          />
          <AdminButtonWrapper>
            <ControlledFileInput
              control={control}
              name="imageFile"
              onFileChange={url => setImageUrl(url)}
              accept="image/jpeg,image/png,image/webp,image/gif"
            />
            {currentUrl && imageUrl !== 'default' && (
              <CustomButton onClick={resetImage} textColor="info">
                {t('BUTTONS.DEFAULT')}
              </CustomButton>
            )}
            {currentUrl !== imageUrl && (
              <CustomButton
                textColor="warning"
                onClick={() => {
                  reset();
                  if (currentUrl) {
                    setImageUrl(currentUrl);
                  }
                }}
              >
                {t('BUTTONS.CANCEL')}
              </CustomButton>
            )}
            {currentUrl && currentUrl !== 'default' && imageUrl !== 'default' && (
              <ConfirmationModal
                title={t('FORMS.IMAGE.REMOVE.TITLE')}
                loading={loading}
                onConfirm={removeImage}
                btn={
                  <CustomButton textColor="error">{t('FORMS.IMAGE.REMOVE.BUTTON')}</CustomButton>
                }
              >
                {t('FORMS.IMAGE.REMOVE.MESSAGE')}
              </ConfirmationModal>
            )}
          </AdminButtonWrapper>
        </CustomStack>
      </CustomGridContainer>
    </FormContainer>
  );
}
