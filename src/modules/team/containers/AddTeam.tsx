import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_ORG_TEAMS } from '../../organization/graphql';
import { FETCH_TEAMS_BY_USER } from '../../profile/graphql';
import AddTeamForm from '../forms/add-team/AddTeamForm';
import { mapFormDataToMutationInput, TeamFormData } from '../forms/add-team/schema';
import { ADD_TEAM } from '../graphql';
import { useInitialTeamState } from '../hooks/useInitialTeamState';

export default function AddTeam() {
  const { t } = useTranslation('team');

  return (
    <AdminButtonWrapper>
      <FormModal title={t('PAGES.ADD_TEAM')}>{close => <AddTeamContent close={close} />}</FormModal>
    </AdminButtonWrapper>
  );
}

function AddTeamContent({ close }: { close: () => void }) {
  const { t } = useTranslation('team');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const { initialTeamDetailsState, loading: initLoading, error: initError } = useInitialTeamState();

  const [addTeam, { loading, error: mutationError }] = useMutation(ADD_TEAM, {
    refetchQueries: [
      {
        query: FETCH_ORG_TEAMS,
        variables: { orgId, includeInactive: false },
      },
      {
        query: FETCH_ORG_TEAMS,
        variables: { orgId, includeInactive: true },
      },
      { query: FETCH_TEAMS_BY_USER },
    ],
    awaitRefetchQueries: true,
  });

  const onSubmit = async (data: TeamFormData) => {
    try {
      await addTeam({ variables: { orgId: orgId!, ...mapFormDataToMutationInput({ ...data }) } });
      dispatch(
        showAlert({
          text: t('ALERTS.ADD_TEAM.SUCCESS'),
          type: 'success',
        })
      );
      close();
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          text: t('ALERTS.ADD_TEAM.ERROR'),
          type: 'error',
        })
      );
    }
  };

  return initLoading ? (
    <Spinner />
  ) : (
    <AddTeamForm
      onSubmit={onSubmit}
      loading={loading}
      defaultValues={initialTeamDetailsState}
      error={initError || mutationError}
    />
  );
}
