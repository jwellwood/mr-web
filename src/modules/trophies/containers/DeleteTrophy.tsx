import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_PLAYER_TROPHIES } from '../../players/graphql';
import { DELETE_TROPHY, FETCH_TROPHIES } from '../graphql';

interface Props {
  trophyId: string;
  onDeleted: () => void;
}

export default function DeleteTrophy({ trophyId, onDeleted }: Props) {
  const { t } = useTranslation('trophies');
  const { teamId, playerId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const [deleteTrophy, { error, loading }] = useMutation(DELETE_TROPHY, {
    refetchQueries: [
      { query: FETCH_TROPHIES, variables: { teamId: teamId! } },
      ...(playerId ? [{ query: FETCH_PLAYER_TROPHIES, variables: { playerId } }] : []),
    ],
  });

  const onDelete = async () => {
    try {
      await deleteTrophy({ variables: { teamId: teamId!, trophyId } });
      dispatch(showAlert({ text: t('ALERTS.DELETE_TROPHY.SUCCESS'), type: 'success' }));
      onDeleted();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.DELETE_TROPHY.ERROR'), type: 'error' }));
    }
  };

  return (
    <DeleteModal title={t('PAGES.TROPHY')} error={error} onDelete={onDelete} loading={loading} />
  );
}
