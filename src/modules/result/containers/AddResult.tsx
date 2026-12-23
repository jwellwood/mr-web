import { useApolloClient, useMutation } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_RESULTS } from '../../results/graphql';
import { useOrgSeasonOptions } from '../../seasons/hooks/useOrgSeasonOptions';
import ResultForm from '../forms/result/ResultForm';
import { initialResultState, type ResultFormData } from '../forms/result/schema';
import { ADD_RESULT } from '../graphql';
import { mapFormToAddResult } from '../helpers/mapResultForm';

interface Props {
  seasonId: string;
  seasonQueryId: string;
  competitionId: string;
}

export default function AddResult(props: Props) {
  const { t } = useTranslation('results');
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      title={t('PAGES.ADD')}
      onRequestClose={close => {
        if (!submitting) close();
      }}
    >
      {close => (
        <AddResultContent
          {...props}
          close={close}
          submitting={submitting}
          setSubmitting={setSubmitting}
        />
      )}
    </FormModal>
  );
}

function AddResultContent({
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
  const [addResult, { error }] = useMutation(ADD_RESULT);
  const [defaultValues] = useState<ResultFormData>({
    ...initialResultState,
    orgSeasonId: seasonId,
    competitionId,
  });

  const onSubmit = async (formData: ResultFormData) => {
    setSubmitting(true);
    try {
      await addResult({ variables: mapFormToAddResult(formData, orgId!, seasonId) });
    } catch (saveError) {
      console.error(saveError);
      dispatch(showAlert({ text: t('ALERTS.ADD.ERROR'), type: 'error' }));
      setSubmitting(false);
      return;
    }

    try {
      await client.query({
        query: FETCH_RESULTS,
        variables: { orgId: orgId!, orgSeasonId: seasonQueryId, competitionId },
        fetchPolicy: 'network-only',
      });
      dispatch(showAlert({ text: t('ALERTS.ADD.SUCCESS'), type: 'success' }));
    } catch (refreshError) {
      console.error(refreshError);
      dispatch(showAlert({ text: t('ALERTS.SAVED_REFRESH_ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
      close();
    }
  };

  return (
    <ResultForm
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      loading={submitting || orgSeasonsLoading}
      error={orgSeasonsError || error}
      orgSeasonOptions={orgSeasonOptions}
      fixedSeasonQueryId={seasonQueryId}
    />
  );
}
