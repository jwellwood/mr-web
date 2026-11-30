import { useMutation, useQuery } from '@apollo/client/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams, useUpload } from '../../../hooks';
import { removeTeamBadge, uploadTeamBadge } from '../../../services/images';
import { AppDispatch, showAlert } from '../../../store';
import EditTeamBadgeForm from '../forms/edit-team-badge/EditTeamBadgeForm';
import { EDIT_TEAM_BADGE, FETCH_TEAM } from '../graphql';

export default function EditTeamBadge() {
  const { t } = useTranslation('team');

  return (
    <FormModal title={t('PAGES.EDIT_TEAM_BADGE')}>
      {close => <EditTeamBadgeContent close={close} />}
    </FormModal>
  );
}

function EditTeamBadgeContent({ close }: { close: () => void }) {
  const dispatch: AppDispatch = useDispatch();
  const { teamId } = useCustomParams();

  const {
    data,
    error,
    loading: teamLoading,
    refetch,
  } = useQuery(FETCH_TEAM, {
    variables: { teamId: teamId! },
  });

  const [editTeamBadge, { loading: editLoading, error: editError }] = useMutation(EDIT_TEAM_BADGE, {
    variables: { teamId: teamId! },
    onError: err => dispatch(showAlert({ text: err.message, type: 'error' })),
  });

  const { loading, onSubmit, removeImage, imageUrl, setImageUrl } = useUpload({
    uploadFunc: uploadTeamBadge,
    removeFunc: removeTeamBadge,
    graphQLMutation: editTeamBadge,
    refetchFunc: refetch,
    url: data?.team?.teamBadge?.url,
    public_id: data?.team?.teamBadge?.public_id,
    onSuccess: close,
  });

  useEffect(() => {
    if (data) {
      setImageUrl(data.team.teamBadge?.url ?? null);
    }
  }, [data, setImageUrl]);

  const isLoading = loading || teamLoading || editLoading;

  if (teamLoading) return <Spinner />;

  return (
    <EditTeamBadgeForm
      data={data}
      loading={isLoading}
      error={error || editError}
      onSubmit={onSubmit}
      imageUrl={imageUrl || undefined}
      setImageUrl={setImageUrl}
      removeImage={removeImage}
    />
  );
}
