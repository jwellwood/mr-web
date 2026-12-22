import { useMutation } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { useMatchPlayersInput } from '../../matches/hooks/useMatchPlayersInput';
import AwardForm from '../forms/AwardForm';
import { initialAwardState, type AwardFormData } from '../forms/schema';
import { ADD_AWARD, FETCH_AWARDS } from '../graphql';

interface Props {
  seasonId: string;
}

export default function AddAward({ seasonId }: Props) {
  const { t } = useTranslation('awards');

  return (
    <FormModal title={t('PAGES.ADD_AWARD')}>
      {close => <AddAwardContent seasonId={seasonId} close={close} />}
    </FormModal>
  );
}

function AddAwardContent({ seasonId, close }: Props & { close: () => void }) {
  const { t } = useTranslation('awards');
  const { teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const {
    players,
    loading: playersLoading,
    error: playersError,
  } = useMatchPlayersInput(teamId, seasonId);
  const playerOptions = useMemo(
    () => players.map(player => ({ label: player.name, value: player._id })),
    [players]
  );
  const [addAward, { loading, error }] = useMutation(ADD_AWARD, {
    refetchQueries: [{ query: FETCH_AWARDS, variables: { seasonId } }],
  });

  const onSubmit = async (formData: AwardFormData) => {
    try {
      await addAward({
        variables: {
          ...formData,
          teamId: teamId!,
          seasonId,
          awardValue: +(formData.awardValue || 0),
        },
      });
      dispatch(showAlert({ text: t('ALERTS.ADD_AWARD.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.ADD_AWARD.ERROR'), type: 'error' }));
    }
  };

  return (
    <AwardForm
      onSubmit={onSubmit}
      defaultValues={initialAwardState}
      playersOptions={playerOptions}
      loading={loading || playersLoading}
      error={playersError || error}
    />
  );
}
