import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { useCompetitionOptions } from '../../competitions/hooks/useCompetitionOptions';
import { useTeamOptions } from '../../team/hooks';
import OrgSeasonForm from '../forms/OrgSeasonForm';
import type { OrgSeasonFormData } from '../forms/schema';
import { EDIT_ORG_SEASON, FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../graphql';
import { mapFormToEditOrgSeason, mapOrgSeasonToForm } from '../helpers/mapOrgSeasonForm';
import DeleteOrgSeason from './DeleteOrgSeason';

export default function EditOrgSeason({ seasonId }: { seasonId: string }) {
  const { t } = useTranslation('seasons');

  return (
    <FormModal title={t('PAGES.EDIT_SEASON')}>
      {close => <EditOrgSeasonContent seasonId={seasonId} close={close} />}
    </FormModal>
  );
}

function EditOrgSeasonContent({ seasonId, close }: { seasonId: string; close: () => void }) {
  const { t } = useTranslation('seasons');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const { teamOptions, loading: teamOptionsLoading, error: teamOptionsError } = useTeamOptions();
  const {
    competitionOptions,
    loading: competitionOptionsLoading,
    error: competitionOptionsError,
  } = useCompetitionOptions();

  const { loading, error, data } = useQuery(FETCH_ORG_SEASON, {
    variables: { orgId: orgId!, seasonId },
  });

  const [editOrgSeason, { loading: editLoading, error: editError }] = useMutation(EDIT_ORG_SEASON, {
    refetchQueries: [
      { query: FETCH_ORG_SEASONS, variables: { orgId: orgId! } },
      { query: FETCH_ORG_SEASON, variables: { orgId: orgId!, seasonId } },
    ],
    awaitRefetchQueries: true,
    update(cache) {
      cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'ORG_SEASON',
        args: { orgId, seasonId: 'default' },
      });
    },
  });

  const defaultValues: OrgSeasonFormData | null = useMemo(() => {
    if (!data?.orgSeason) return null;
    return mapOrgSeasonToForm(data.orgSeason);
  }, [data]);

  const onSubmit = async (formData: OrgSeasonFormData) => {
    try {
      const variables = mapFormToEditOrgSeason(formData, orgId!, seasonId);
      await editOrgSeason({ variables });
      dispatch(showAlert({ text: t('ALERTS.EDIT_SEASON.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.EDIT_SEASON.ERROR'), type: 'error' }));
    }
  };

  if (error && !defaultValues) return <DataError error={error} />;
  if (!defaultValues) return <Spinner />;

  return (
    <>
      <OrgSeasonForm
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        loading={loading || editLoading || teamOptionsLoading || competitionOptionsLoading}
        error={error || teamOptionsError || competitionOptionsError || editError}
        teamOptions={teamOptions}
        competitionOptions={competitionOptions}
      />
      <DeleteOrgSeason seasonId={seasonId} onDeleted={close} />
    </>
  );
}
