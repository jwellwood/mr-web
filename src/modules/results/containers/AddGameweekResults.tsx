import { useApolloClient, useMutation } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import type { ResultFormData } from '../../result/forms/result/schema';
import { ADD_RESULT } from '../../result/graphql';
import { mapFormToAddResult } from '../../result/helpers/mapResultForm';
import { useOrgSeasonOptions } from '../../seasons/hooks/useOrgSeasonOptions';
import BatchResultForm from '../forms/batch-result/BatchResultForm';
import { initialBatchResultState, type BatchResultFormData } from '../forms/batch-result/schema';
import { FETCH_RESULTS } from '../graphql';

interface Props {
  seasonId: string;
  seasonQueryId: string;
  competitionId: string;
}

export default function AddGameweekResults(props: Props) {
  const { t } = useTranslation('results');
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      title={t('PAGES.ADD_ROUND')}
      onRequestClose={close => {
        if (!submitting) close();
      }}
    >
      {close => (
        <AddGameweekContent
          {...props}
          close={close}
          submitting={submitting}
          setSubmitting={setSubmitting}
        />
      )}
    </FormModal>
  );
}

function AddGameweekContent({
  seasonId,
  seasonQueryId,
  competitionId,
  close,
  submitting,
  setSubmitting,
}: Props & { close: () => void; submitting: boolean; setSubmitting: (value: boolean) => void }) {
  const { t } = useTranslation('results');
  const { orgId } = useCustomParams();
  const client = useApolloClient();
  const dispatch: AppDispatch = useDispatch();
  const {
    orgSeasonOptions,
    loading: orgSeasonsLoading,
    error: orgSeasonsError,
  } = useOrgSeasonOptions();
  const [addResult] = useMutation(ADD_RESULT);
  const [defaultValues, setDefaultValues] = useState<BatchResultFormData>({
    ...initialBatchResultState(seasonId),
    competitionId,
  });
  const [formVersion, setFormVersion] = useState(0);
  const [saveError, setSaveError] = useState<string>();

  const onSubmit = async (formData: BatchResultFormData) => {
    setSubmitting(true);
    setSaveError(undefined);
    const outcomes = await Promise.allSettled(
      formData.matches.map(match => {
        const single: ResultFormData = {
          date: formData.date,
          kickoffTime: match.kickoffTime || formData.kickoffTime,
          gameWeek: formData.gameWeek,
          competitionId: formData.competitionId,
          orgSeasonId: formData.orgSeasonId,
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          homeGoals: match.homeGoals,
          awayGoals: match.awayGoals,
          isForfeit: match.isForfeit ?? false,
          isBye: match.isBye,
        };
        return addResult({ variables: mapFormToAddResult(single, orgId!, seasonId) });
      })
    );
    const failed = formData.matches.filter((_, index) => outcomes[index].status === 'rejected');
    const savedCount = outcomes.length - failed.length;
    outcomes.forEach(outcome => {
      if (outcome.status === 'rejected') console.error(outcome.reason);
    });

    let refreshFailed = false;
    try {
      await client.query({
        query: FETCH_RESULTS,
        variables: { orgId: orgId!, orgSeasonId: seasonQueryId, competitionId },
        fetchPolicy: 'network-only',
      });
    } catch (refreshError) {
      console.error(refreshError);
      refreshFailed = true;
    }

    if (failed.length) {
      const message = t('ALERTS.ADD_GAMEWEEK.PARTIAL', {
        saved: savedCount,
        failed: failed.length,
      });
      const text = refreshFailed ? `${message} ${t('ALERTS.REFRESH_ERROR')}` : message;
      setDefaultValues({ ...formData, matches: failed });
      setFormVersion(version => version + 1);
      setSaveError(text);
      dispatch(showAlert({ text, type: 'error' }));
    } else {
      dispatch(
        showAlert({
          text: refreshFailed
            ? t('ALERTS.SAVED_REFRESH_ERROR')
            : t('ALERTS.ADD_GAMEWEEK.ADDED', { count: savedCount }),
          type: refreshFailed ? 'error' : 'success',
        })
      );
      close();
    }
    setSubmitting(false);
  };

  return (
    <BatchResultForm
      key={formVersion}
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      loading={submitting || orgSeasonsLoading}
      error={orgSeasonsError || (saveError ? { message: saveError } : undefined)}
      orgSeasonOptions={orgSeasonOptions}
      fixedSeasonQueryId={seasonQueryId}
      allowRetry={formVersion > 0}
    />
  );
}
