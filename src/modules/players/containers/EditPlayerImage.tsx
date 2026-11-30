import { useMutation, useQuery } from '@apollo/client/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { AdminButton, DataError } from '../../../components';
import ImageForm from '../../../components/forms/image-form/ImageForm';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { IMAGE_TYPE } from '../../../constants';
import { useCustomParams, useUpload } from '../../../hooks';
import { removePlayerPhoto, uploadPlayerPhoto } from '../../../services/images/player-images';
import { AppDispatch, showAlert } from '../../../store';
import { EDIT_PLAYER_PHOTO, FETCH_PLAYER } from '../graphql';

interface Props {
  playerId: string;
}

export default function EditPlayerImage({ playerId }: Props) {
  const { t } = useTranslation('players');

  return (
    <FormModal
      opener={<AdminButton title={t('LINKS.EDIT_PLAYER_PHOTO')} />}
      title={t('PAGES.EDIT_PLAYER_PHOTO')}
    >
      {close => <EditPlayerImageContent playerId={playerId} close={close} />}
    </FormModal>
  );
}

function EditPlayerImageContent({ playerId, close }: Props & { close: () => void }) {
  const dispatch: AppDispatch = useDispatch();
  const { teamId } = useCustomParams();
  const {
    data,
    error,
    loading: playerLoading,
    refetch,
  } = useQuery(FETCH_PLAYER, {
    variables: { playerId },
  });
  const [editPlayerPhoto, { loading: editLoading, error: editError }] = useMutation(
    EDIT_PLAYER_PHOTO,
    {
      variables: { teamId: teamId!, playerId },
      onError: err => dispatch(showAlert({ text: err.message, type: 'error' })),
    }
  );
  const { loading, onSubmit, removeImage, imageUrl, setImageUrl } = useUpload({
    uploadFunc: uploadPlayerPhoto,
    removeFunc: removePlayerPhoto,
    graphQLMutation: editPlayerPhoto,
    refetchFunc: refetch,
    url: data?.player?.image?.url,
    public_id: data?.player?.image?.public_id,
    onSuccess: close,
  });

  useEffect(() => {
    if (data) {
      setImageUrl(data.player.image.url);
    }
  }, [data, setImageUrl]);

  if (error) return <DataError error={error} />;
  if (!imageUrl) return <Spinner />;

  return (
    <ImageForm
      imageUrl={imageUrl}
      setImageUrl={setImageUrl}
      currentUrl={data?.player?.image?.url}
      onSubmit={onSubmit}
      removeImage={removeImage}
      loading={loading || playerLoading || editLoading}
      error={editError}
      fallbackIcon={IMAGE_TYPE.USER}
    />
  );
}
