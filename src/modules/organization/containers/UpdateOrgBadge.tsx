import { useMutation, useQuery } from '@apollo/client/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import ImageForm from '../../../components/forms/image-form/ImageForm';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { IMAGE_TYPE } from '../../../constants';
import { useCustomParams, useUpload } from '../../../hooks';
import { removeOrgBadge, uploadOrgBadge } from '../../../services/images';
import { EDIT_ORG_BADGE, FETCH_ORG } from '../graphql';

export default function UpdateOrgBadge() {
  const { t } = useTranslation('organization');

  return (
    <FormModal title={t('PAGES.EDIT_BADGE')}>
      {close => <UpdateOrgBadgeContent close={close} />}
    </FormModal>
  );
}

function UpdateOrgBadgeContent({ close }: { close: () => void }) {
  const { orgId } = useCustomParams();
  const {
    data,
    error,
    loading: loadingOrg,
    refetch,
  } = useQuery(FETCH_ORG, {
    variables: { orgId: orgId! },
  });
  const [editOrgBadge, { loading: editLoading, error: editError }] = useMutation(EDIT_ORG_BADGE, {
    variables: { orgId: orgId! },
  });
  const { loading, onSubmit, removeImage, imageUrl, setImageUrl } = useUpload({
    uploadFunc: uploadOrgBadge,
    removeFunc: removeOrgBadge,
    graphQLMutation: editOrgBadge,
    refetchFunc: refetch,
    url: data?.org?.badge?.url,
    public_id: data?.org?.badge?.public_id,
    onSuccess: close,
  });

  useEffect(() => {
    if (data) {
      setImageUrl(data.org.badge?.url ?? null);
    }
  }, [data, setImageUrl]);

  if (error && !data) return <DataError error={error} />;
  if (loadingOrg && !data) return <Spinner />;

  return (
    <ImageForm
      loading={loading || loadingOrg || editLoading}
      imageUrl={imageUrl || 'default'}
      setImageUrl={setImageUrl}
      onSubmit={onSubmit}
      currentUrl={data?.org?.badge?.url}
      removeImage={removeImage}
      error={error || editError}
      fallbackIcon={IMAGE_TYPE.BADGE}
    />
  );
}
