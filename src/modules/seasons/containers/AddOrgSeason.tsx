import { useMutation } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { useCompetitionOptions } from '../../competitions/hooks/useCompetitionOptions';
import { useTeamOptions } from '../../team/hooks';
import OrgSeasonForm from '../forms/OrgSeasonForm';
import { initialOrgSeasonState, type OrgSeasonFormData } from '../forms/schema';
import { ADD_ORG_SEASON, FETCH_ORG_SEASONS } from '../graphql';
import { mapFormToAddOrgSeason } from '../helpers/mapOrgSeasonForm';

export default function AddOrgSeason() {
  const { t } = useTranslation('seasons');

  return (
    <AdminButtonWrapper>
      <FormModal title={t('PAGES.ADD_SEASON')}>
        {close => <AddOrgSeasonContent close={close} />}
      </FormModal>
    </AdminButtonWrapper>
  );
}

function AddOrgSeasonContent({ close }: { close: () => void }) {
  const { t } = useTranslation('seasons');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const { teamOptions, loading: teamOptionsLoading, error: teamOptionsError } = useTeamOptions();
  const {
    competitionOptions,
    loading: competitionOptionsLoading,
    error: competitionOptionsError,
  } = useCompetitionOptions();
  const defaultValues: OrgSeasonFormData = useMemo(() => ({ ...initialOrgSeasonState }), []);

  const [addOrgSeason, { loading, error }] = useMutation(ADD_ORG_SEASON, {
    refetchQueries: [{ query: FETCH_ORG_SEASONS, variables: { orgId } }],
    awaitRefetchQueries: true,
  });

  const onSubmit = async (formData: OrgSeasonFormData) => {
    try {
      const variables = mapFormToAddOrgSeason(formData, orgId!);
      await addOrgSeason({ variables });
      dispatch(showAlert({ text: t('ALERTS.ADD_SEASON.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.ADD_SEASON.ERROR'), type: 'error' }));
    }
  };

  return (
    <OrgSeasonForm
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      loading={loading || teamOptionsLoading || competitionOptionsLoading}
      error={teamOptionsError || competitionOptionsError || error}
      teamOptions={teamOptions}
      competitionOptions={competitionOptions}
    />
  );
}
