import { useMutation } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { initialTeamSeasonState, SeasonFormData } from '../forms/schema';
import SeasonForm from '../forms/SeasonForm';
import { ADD_SEASON, FETCH_SEASONS, FETCH_SEASONS_POSITION } from '../graphql';
import { mapSeasonForm } from '../helpers/mapSeasonForm';
import { useSeasonInput } from '../hooks/useSeasonInput';

export default function AddSeason() {
  const { t } = useTranslation('teamseasons');

  return (
    <FormModal title={t('PAGES.ADD_SEASON')}>
      {close => <AddSeasonContent close={close} />}
    </FormModal>
  );
}

function AddSeasonContent({ close }: { close: () => void }) {
  const { t } = useTranslation('teamseasons');
  const { orgId, teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const defaultValues: SeasonFormData = useMemo(() => ({ ...initialTeamSeasonState }), []);

  const { competitionOptions, orgSeasonOptions, orgError, orgLoading } = useSeasonInput(orgId);

  const [addSeason, { loading, error }] = useMutation(ADD_SEASON, {
    refetchQueries: [
      { query: FETCH_SEASONS_POSITION, variables: { teamId: teamId! } },
      { query: FETCH_SEASONS, variables: { teamId: teamId! } },
    ],
  });

  const onSubmit = async (formData: SeasonFormData) => {
    try {
      await addSeason({
        variables: { teamId: teamId!, ...mapSeasonForm.toVariables(formData) },
      });
      dispatch(showAlert({ text: t('ALERTS.ADD_SEASON.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.ADD_SEASON.ERROR'), type: 'error' }));
    }
  };

  return (
    <SeasonForm
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      competitionOptions={competitionOptions}
      orgSeasonOptions={orgSeasonOptions}
      loading={loading || orgLoading}
      error={orgError || error}
    />
  );
}
