import { useMutation, useQuery } from '@apollo/client/react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { useCustomParams } from '../../../hooks';
import {
  AppDispatch,
  getTempMatch,
  getTempPlayers,
  setTmpPlayers,
  setTmpMatch,
  showAlert,
} from '../../../store';
import { FETCH_SQUAD_LIST_BY_SEASON } from '../../squad/graphql';
import MatchFormModal from '../forms/components/MatchFormModal';
import MatchFormStepper from '../forms/components/MatchFormStepper';
import {
  mapFetchedMatchToTempMatch,
  mapFetchedPlayersToTempPlayers,
  mapTempMatchToMutation,
} from '../forms/mappers';
import { EDIT_MATCH, FETCH_MATCHES, FETCH_MATCH } from '../graphql';
import { invalidateMatchStats } from '../helpers/invalidateMatchStats';

export default function EditMatch() {
  const { t } = useTranslation('matches');

  return (
    <MatchFormModal title={t('PAGES.EDIT_MATCH')}>
      {(close, setSubmitting) => <EditMatchContent close={close} setSubmitting={setSubmitting} />}
    </MatchFormModal>
  );
}

function EditMatchContent({
  close,
  setSubmitting,
}: {
  close: () => void;
  setSubmitting: (submitting: boolean) => void;
}) {
  const { t } = useTranslation('matches');
  const { teamId, matchId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const currentTempMatch = useSelector(getTempMatch);
  const currentTempPlayers = useSelector(getTempPlayers);
  const initializedId = useRef<string | null>(null);

  const { data, error } = useQuery(FETCH_MATCH, {
    variables: { matchId: matchId! },
  });
  const [editMatch, { error: editError, loading: editLoading }] = useMutation(EDIT_MATCH, {
    update: invalidateMatchStats,
    refetchQueries: [
      { query: FETCH_MATCHES, variables: { teamId: teamId!, seasonId: currentTempMatch.seasonId } },
      {
        query: FETCH_SQUAD_LIST_BY_SEASON,
        variables: { teamId: teamId!, seasonId: currentTempMatch.seasonId },
      },
      ...(data?.match.seasonId._id && data.match.seasonId._id !== currentTempMatch.seasonId
        ? [
            {
              query: FETCH_MATCHES,
              variables: { teamId: teamId!, seasonId: data.match.seasonId._id },
            },
            {
              query: FETCH_SQUAD_LIST_BY_SEASON,
              variables: { teamId: teamId!, seasonId: data.match.seasonId._id },
            },
          ]
        : []),
      { query: FETCH_MATCH, variables: { matchId } },
    ],
  });

  useEffect(() => {
    if (data?.match && matchId && data.match._id === matchId && initializedId.current !== matchId) {
      initializedId.current = matchId;
      dispatch(setTmpMatch(mapFetchedMatchToTempMatch(data.match)));
      dispatch(
        setTmpPlayers({ matchPlayers: mapFetchedPlayersToTempPlayers(data.match.matchPlayers) })
      );
    }
  }, [data, dispatch, matchId]);

  const onSubmit = async () => {
    if (!teamId || !matchId) {
      console.error('Missing team or match id');
      dispatch(showAlert({ text: t('ALERTS.EDIT_MATCH.ERROR'), type: 'error' }));
      return;
    }
    setSubmitting(true);
    try {
      await editMatch({
        variables: {
          matchId,
          ...mapTempMatchToMutation(teamId, currentTempMatch, currentTempPlayers),
        },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT_MATCH.SUCCESS'), type: 'success' }));
      close();
    } catch (err) {
      console.error('Edit match error', err);
      dispatch(showAlert({ text: t('ALERTS.EDIT_MATCH.ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  const initialized = !!matchId && data?.match._id === matchId && currentTempMatch._id === matchId;
  if (!initialized && error) return <DataError error={error} />;
  if (!initialized) {
    return <Spinner />;
  }

  return (
    <MatchFormStepper
      onSubmit={onSubmit}
      loading={editLoading}
      error={editError || error}
      onDeleted={close}
      setSubmitting={setSubmitting}
      originalSeasonId={data?.match.seasonId._id}
    />
  );
}
