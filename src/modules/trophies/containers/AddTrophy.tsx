import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams, useSeasons } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import TrophyForm from '../forms/TrophyForm';
import { ADD_TROPHY, FETCH_TROPHIES } from '../graphql';
import { initialTrophyFormState, type TrophyFormData } from '../schema/team-trophy';

export default function AddTrophy() {
  const { t } = useTranslation('trophies');

  return (
    <FormModal title={t('PAGES.ADD_TROPHY')}>
      {close => <AddTrophyContent close={close} />}
    </FormModal>
  );
}

function AddTrophyContent({ close }: { close: () => void }) {
  const { t } = useTranslation('trophies');
  const { teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const { seasonOptions, loading: loadingSeasons, error: seasonError } = useSeasons();
  const [addTrophy, { loading, error }] = useMutation(ADD_TROPHY, {
    refetchQueries: [{ query: FETCH_TROPHIES, variables: { teamId: teamId! } }],
  });

  const onSubmit = async (formData: TrophyFormData) => {
    try {
      await addTrophy({
        variables: { teamId: teamId!, ...formData, year: String(formData.year.getFullYear()) },
      });
      dispatch(showAlert({ text: t('ALERTS.ADD_TROPHY.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      dispatch(
        showAlert({
          text: error instanceof Error ? error.message : t('ALERTS.ADD_TROPHY.ERROR'),
          type: 'error',
        })
      );
    }
  };

  return (
    <TrophyForm
      onSubmit={onSubmit}
      defaultValues={initialTrophyFormState}
      seasonOptions={seasonOptions}
      loading={loading || loadingSeasons}
      error={seasonError || error}
      hasOrgTrophy={false}
    />
  );
}
