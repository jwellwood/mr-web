import { useMutation } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { useMatchPlayersInput } from '../../matches/hooks/useMatchPlayersInput';
import AwardForm from '../forms/AwardForm';
import type { AwardFormData } from '../forms/schema';
import {
  EDIT_AWARD,
  FETCH_AWARD,
  FETCH_AWARDS,
  FETCH_AWARDS_BY_PLAYER,
  type T_FETCH_AWARD,
} from '../graphql';
import { mapAwardToForm, mapFormToEditAwardVariables } from '../helpers/mapAwardForm';
import DeleteAward from './DeleteAward';

interface Props {
  award: T_FETCH_AWARD['award'];
  seasonId: string;
  onDeleted: () => void;
}

export default function EditAward({ award, seasonId, onDeleted }: Props) {
  const { t } = useTranslation('awards');

  return (
    <FormModal title={t('PAGES.EDIT_AWARD')}>
      {close => (
        <EditAwardContent award={award} seasonId={seasonId} onDeleted={onDeleted} close={close} />
      )}
    </FormModal>
  );
}

function EditAwardContent({ award, seasonId, onDeleted, close }: Props & { close: () => void }) {
  const { t } = useTranslation('awards');
  const { teamId, playerId } = useCustomParams();
  const { _id: awardId } = award;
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
  const [editAward, { loading, error }] = useMutation(EDIT_AWARD, {
    refetchQueries: [
      { query: FETCH_AWARDS, variables: { seasonId } },
      { query: FETCH_AWARD, variables: { awardId } },
      ...(playerId ? [{ query: FETCH_AWARDS_BY_PLAYER, variables: { playerId } }] : []),
    ],
  });

  const onSubmit = async (formData: AwardFormData) => {
    try {
      await editAward({
        variables: { teamId: teamId!, awardId, ...mapFormToEditAwardVariables(formData) },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT_AWARD.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.EDIT_AWARD.ERROR'), type: 'error' }));
    }
  };

  return (
    <>
      <AwardForm
        onSubmit={onSubmit}
        defaultValues={mapAwardToForm(award)}
        playersOptions={playerOptions}
        loading={loading || playersLoading}
        error={playersError || error}
      />
      <DeleteAward
        awardId={awardId}
        seasonId={seasonId}
        onDeleted={() => {
          close();
          onDeleted();
        }}
      />
    </>
  );
}
