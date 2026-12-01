import { useMutation, useQuery } from '@apollo/client/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import ImageForm from '../../../components/forms/image-form/ImageForm';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { IMAGE_TYPE } from '../../../constants';
import { useUpload } from '../../../hooks';
import { removeUserImage, uploadUserImage } from '../../../services/images';
import { EDIT_PROFILE_IMAGE, FETCH_USER } from '../graphql';

export default function EditProfileImage() {
  const { t } = useTranslation('profile');

  return (
    <FormModal title={t('PAGES.EDIT_PROFILE_IMAGE')}>
      {close => <EditProfileImageContent close={close} />}
    </FormModal>
  );
}

function EditProfileImageContent({ close }: { close: () => void }) {
  const { data, error, loading: loadingUser, refetch } = useQuery(FETCH_USER);
  const [editProfileImage, { loading: editLoading, error: editError }] =
    useMutation(EDIT_PROFILE_IMAGE);

  const { loading, onSubmit, removeImage, imageUrl, setImageUrl } = useUpload({
    uploadFunc: uploadUserImage,
    removeFunc: removeUserImage,
    graphQLMutation: editProfileImage,
    refetchFunc: refetch,
    url: data?.user?.image.url,
    public_id: data?.user?.image?.public_id,
    onSuccess: close,
  });

  useEffect(() => {
    if (data) setImageUrl(data.user.image?.url ?? null);
  }, [data, setImageUrl]);

  const loadingState = loading || loadingUser || editLoading;

  if (error && !data) return <DataError error={error} />;
  if (loadingUser && !data) return <Spinner />;

  return (
    <ImageForm
      imageUrl={imageUrl || 'default'}
      setImageUrl={setImageUrl}
      onSubmit={onSubmit}
      currentUrl={data?.user?.image?.url}
      removeImage={removeImage}
      error={error || editError}
      loading={loadingState}
      fallbackIcon={IMAGE_TYPE.USER}
    />
  );
}
