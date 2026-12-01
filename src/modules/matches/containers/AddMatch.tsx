import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useCustomParams } from '../../../hooks/useCustomParams';
import { AppDispatch, getTempMatch, getTempPlayers, showAlert } from '../../../store';
import { FETCH_SQUAD_LIST_BY_SEASON } from '../../squad/graphql';
import MatchFormModal from '../forms/components/MatchFormModal';
import MatchFormStepper from '../forms/components/MatchFormStepper';
import { mapTempMatchToMutation } from '../forms/mappers';
import { ADD_MATCH, FETCH_MATCHES } from '../graphql';
import { invalidateMatchStats } from '../helpers/invalidateMatchStats';

export default function AddMatch() {
  const { t } = useTranslation('matches');

  return (
    <MatchFormModal title={t('PAGES.ADD_MATCH')}>
      {(close, setSubmitting) => <AddMatchContent close={close} setSubmitting={setSubmitting} />}
    </MatchFormModal>
  );
}

function AddMatchContent({
  close,
  setSubmitting,
}: {
  close: () => void;
  setSubmitting: (submitting: boolean) => void;
}) {
  const { t } = useTranslation('matches');
  const { teamId } = useCustomParams();
  const currentTempMatch = useSelector(getTempMatch);
  const currentTempPlayers = useSelector(getTempPlayers);
  const dispatch: AppDispatch = useDispatch();

  const [addMatch, { error, loading }] = useMutation(ADD_MATCH, {
    update: invalidateMatchStats,
    refetchQueries: [
      { query: FETCH_MATCHES, variables: { teamId, seasonId: currentTempMatch.seasonId } },
      {
        query: FETCH_SQUAD_LIST_BY_SEASON,
        variables: { teamId, seasonId: currentTempMatch.seasonId },
      },
    ],
  });

  const onSubmit = async () => {
    if (!teamId) {
      console.error('Missing team id');
      dispatch(showAlert({ text: t('ALERTS.ADD_MATCH.ERROR'), type: 'error' }));
      return;
    }

    setSubmitting(true);
    try {
      await addMatch({
        variables: mapTempMatchToMutation(teamId, currentTempMatch, currentTempPlayers),
      });
      dispatch(showAlert({ text: t('ALERTS.ADD_MATCH.SUCCESS'), type: 'success' }));
      close();
    } catch (err) {
      console.error('Add match error', err);
      dispatch(showAlert({ text: t('ALERTS.ADD_MATCH.ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return <MatchFormStepper onSubmit={onSubmit} loading={loading} error={error} />;
}
