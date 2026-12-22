import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_AWARDS, FETCH_AWARDS_BY_PLAYER, DELETE_AWARD } from '../graphql';

interface Props {
  awardId: string;
  seasonId: string;
  onDeleted: () => void;
}

export default function DeleteAward({ awardId, seasonId, onDeleted }: Props) {
  const { t } = useTranslation('awards');
  const { teamId, playerId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const [deleteAward, { error, loading }] = useMutation(DELETE_AWARD, {
    refetchQueries: [
      { query: FETCH_AWARDS, variables: { seasonId } },
      ...(playerId ? [{ query: FETCH_AWARDS_BY_PLAYER, variables: { playerId } }] : []),
    ],
  });

  const onDelete = async () => {
    try {
      await deleteAward({ variables: { teamId: teamId!, awardId } });
      dispatch(showAlert({ text: t('ALERTS.DELETE_AWARD.SUCCESS'), type: 'success' }));
      onDeleted();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.DELETE_AWARD.ERROR'), type: 'error' }));
    }
  };

  return (
    <DeleteModal title={t('PAGES.AWARD')} error={error} onDelete={onDelete} loading={loading} />
  );
}
