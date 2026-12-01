import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import type { SeasonFormData } from '../forms/schema';
import SeasonForm from '../forms/SeasonForm';
import { EDIT_SEASON, FETCH_SEASONS_POSITION, FETCH_SEASON, FETCH_SEASONS } from '../graphql';
import { mapSeasonForm } from '../helpers/mapSeasonForm';
import { useSeasonInput } from '../hooks/useSeasonInput';
import DeleteSeason from './DeleteSeason';

interface Props {
  seasonId: string;
}

export default function EditSeason({ seasonId }: Props) {
  const { t } = useTranslation('teamseasons');

  return (
    <FormModal title={t('PAGES.EDIT_SEASON')}>
      {close => <EditSeasonContent seasonId={seasonId} close={close} />}
    </FormModal>
  );
}

function EditSeasonContent({ seasonId, close }: Props & { close: () => void }) {
  const { t } = useTranslation('teamseasons');
  const { teamId, orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const { loading, error, data } = useQuery(FETCH_SEASON, { variables: { seasonId } });

  const [editSeason, { loading: editLoading, error: editError }] = useMutation(EDIT_SEASON, {
    refetchQueries: [
      { query: FETCH_SEASONS, variables: { teamId: teamId! } },
      { query: FETCH_SEASONS_POSITION, variables: { teamId: teamId! } },
      { query: FETCH_SEASON, variables: { seasonId } },
    ],
  });

  const { competitionOptions, orgSeasonOptions, orgError, orgLoading } = useSeasonInput(orgId);

  const defaultValues: SeasonFormData | null = useMemo(
    () => (data?.season ? mapSeasonForm.toForm(data.season) : null),
    [data]
  );

  const onSubmit = async (formData: SeasonFormData) => {
    try {
      await editSeason({
        variables: {
          teamId: teamId!,
          seasonId,
          ...mapSeasonForm.toVariables(formData),
        },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT_SEASON.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.EDIT_SEASON.ERROR'), type: 'error' }));
    }
  };

  if (error) return <DataError error={error} />;
  if (!defaultValues) return <Spinner />;

  return (
    <>
      <SeasonForm
        competitionOptions={competitionOptions}
        orgSeasonOptions={orgSeasonOptions}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        loading={loading || orgLoading || editLoading}
        error={orgError || editError}
      />
      <DeleteSeason seasonId={seasonId} onDeleted={close} />
    </>
  );
}
