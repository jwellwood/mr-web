import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_TEAMS_BY_USER } from '../../profile/graphql';
import { mapFormDataToMutationInput } from '../forms/add-team/schema';
import EditTeamForm from '../forms/edit-team/EditTeamForm';
import { mapTeamDataToFormData, type EditTeamFormData } from '../forms/edit-team/schema';
import { FETCH_TEAM, EDIT_TEAM } from '../graphql';
import DeleteTeam from './DeleteTeam';

export default function EditTeam() {
  const { t } = useTranslation('team');

  return (
    <FormModal title={t('PAGES.EDIT_TEAM')}>{close => <EditTeamContent close={close} />}</FormModal>
  );
}

function EditTeamContent({ close }: { close: () => void }) {
  const { t } = useTranslation('team');
  const { teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const { loading, error, data, refetch } = useQuery(FETCH_TEAM, {
    variables: { teamId: teamId! },
  });

  const [updateTeamDetails, { loading: updateLoading }] = useMutation(EDIT_TEAM, {
    refetchQueries: [
      { query: FETCH_TEAMS_BY_USER },
      { query: FETCH_TEAM, variables: { teamId: teamId! } },
    ],
    awaitRefetchQueries: true,
  });

  const defaultValues: EditTeamFormData | null = useMemo(
    () => (data?.team ? mapTeamDataToFormData(data.team) : null),
    [data]
  );

  const onSubmit = async (formData: EditTeamFormData) => {
    try {
      await updateTeamDetails({
        variables: { teamId: teamId!, ...mapFormDataToMutationInput(formData) },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT_TEAM.SUCCESS'), type: 'success' }));
      refetch({ teamId: teamId! });
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.EDIT_TEAM.ERROR'), type: 'error' }));
    }
  };

  const isLoading = loading || updateLoading;

  if (loading || !defaultValues) return <Spinner />;

  return (
    <>
      <EditTeamForm
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        loading={isLoading}
        error={error}
      />
      <DeleteTeam />
    </>
  );
}
