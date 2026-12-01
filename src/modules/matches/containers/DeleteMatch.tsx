import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { showAlert } from '../../../store';
import { FETCH_SQUAD_LIST_BY_SEASON } from '../../squad/graphql';
import { DELETE_MATCH, FETCH_MATCHES } from '../graphql';
import { invalidateMatchStats } from '../helpers/invalidateMatchStats';

interface Props {
  onDeleted: () => void;
  setSubmitting: (submitting: boolean) => void;
  seasonId: string;
}

export default function DeleteMatch({ onDeleted, setSubmitting, seasonId }: Props) {
  const { t } = useTranslation('matches');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { teamId, matchId } = useCustomParams();
  const [deleteMatch, { error, loading }] = useMutation(DELETE_MATCH, {
    update: invalidateMatchStats,
    variables: { teamId: teamId!, matchId: matchId! },
    refetchQueries: [
      {
        query: FETCH_MATCHES,
        variables: { teamId, seasonId },
      },
      {
        query: FETCH_SQUAD_LIST_BY_SEASON,
        variables: { teamId, seasonId: seasonId },
      },
    ],
  });

  const onDeleteMatch = async () => {
    setSubmitting(true);
    try {
      await deleteMatch();
      dispatch(showAlert({ text: t('ALERTS.DELETE_MATCH.SUCCESS'), type: 'success' }));
      onDeleted();
      navigate('..');
    } catch (error) {
      console.error('Delete match error', error);
      dispatch(showAlert({ text: t('ALERTS.DELETE_MATCH.ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DeleteModal
      title={t('PAGES.MATCH')}
      loading={loading}
      onDelete={onDeleteMatch}
      error={error}
    />
  );
}
