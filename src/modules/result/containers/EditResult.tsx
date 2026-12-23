import { useApolloClient, useMutation } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_RESULTS } from '../../results/graphql';
import { useOrgSeasonOptions } from '../../seasons/hooks/useOrgSeasonOptions';
import { FETCH_LEAGUE_TABLES } from '../../tables/graphql';
import ResultForm from '../forms/result/ResultForm';
import { ResultFormData } from '../forms/result/schema';
import { EDIT_RESULT, FETCH_RESULT, T_FETCH_RESULT } from '../graphql';
import { mapFormToEditResult, mapResultToForm } from '../helpers/mapResultForm';
import DeleteResult from './DeleteResult';

interface Props {
  result: T_FETCH_RESULT['result'];
}

export default function EditResult({ result }: Props) {
  const { t } = useTranslation('results');
  const [submitting, setSubmitting] = useState(false);

  return (
    <FormModal
      title={t('PAGES.EDIT')}
      onRequestClose={close => {
        if (!submitting) close();
      }}
    >
      {close => (
        <EditResultContent
          result={result}
          close={close}
          submitting={submitting}
          setSubmitting={setSubmitting}
        />
      )}
    </FormModal>
  );
}

function EditResultContent({
  result,
  close,
  submitting,
  setSubmitting,
}: Props & { close: () => void; submitting: boolean; setSubmitting: (value: boolean) => void }) {
  const { t } = useTranslation('results');
  const { orgId } = useCustomParams();
  const navigate = useNavigate();
  const dispatch: AppDispatch = useDispatch();
  const client = useApolloClient();
  const { orgSeasonOptions, loading: orgSeasonsLoading, error } = useOrgSeasonOptions();
  const [editResult] = useMutation(EDIT_RESULT);
  const [defaultValues] = useState(() => mapResultToForm(result));

  const onSubmit = async (formData: ResultFormData) => {
    setSubmitting(true);
    try {
      await editResult({ variables: mapFormToEditResult(formData, orgId!, result._id) });
    } catch (saveError) {
      console.error(saveError);
      dispatch(showAlert({ text: t('ALERTS.EDIT.ERROR'), type: 'error' }));
      setSubmitting(false);
      return;
    }

    try {
      const contexts = [
        { seasonId: result.orgSeasonId._id, competitionId: result.competitionId._id },
        { seasonId: formData.orgSeasonId, competitionId: formData.competitionId },
      ];
      const uniqueContexts = contexts.filter(
        (context, index) =>
          contexts.findIndex(
            other =>
              other.seasonId === context.seasonId && other.competitionId === context.competitionId
          ) === index
      );
      uniqueContexts.forEach(({ seasonId, competitionId }) => {
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'RESULTS',
          args: { orgId: orgId!, orgSeasonId: seasonId, competitionId },
        });
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'LEAGUE_TABLE_DATA',
          args: { orgId: orgId!, orgSeasonId: seasonId, compId: competitionId },
        });
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'RESULTS',
          args: { orgId: orgId!, orgSeasonId: 'default', competitionId },
        });
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'LEAGUE_TABLE_DATA',
          args: { orgId: orgId!, orgSeasonId: 'default', compId: competitionId },
        });
      });
      await Promise.all([
        client.query({
          query: FETCH_RESULT,
          variables: { resultId: result._id },
          fetchPolicy: 'network-only',
        }),
        ...uniqueContexts.flatMap(({ seasonId, competitionId }) => [
          client.query({
            query: FETCH_RESULTS,
            variables: { orgId: orgId!, orgSeasonId: seasonId, competitionId },
            fetchPolicy: 'network-only',
          }),
          client.query({
            query: FETCH_LEAGUE_TABLES,
            variables: { orgId: orgId!, orgSeasonId: seasonId, compId: competitionId },
            fetchPolicy: 'network-only',
          }),
        ]),
      ]);
      dispatch(showAlert({ text: t('ALERTS.EDIT.SUCCESS'), type: 'success' }));
    } catch (refreshError) {
      console.error(refreshError);
      dispatch(showAlert({ text: t('ALERTS.EDIT.REFRESH_ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
      close();
    }
  };

  return (
    <>
      <ResultForm
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        loading={submitting || orgSeasonsLoading}
        error={error}
        orgSeasonOptions={orgSeasonOptions}
      />
      <DeleteResult
        resultId={result._id}
        orgSeasonId={result.orgSeasonId._id}
        competitionId={result.competitionId._id}
        onDeleted={() => navigate(`/org/${orgId}/org_season/${result.orgSeasonId._id}`)}
        onSubmittingChange={setSubmitting}
        disabled={submitting}
      />
    </>
  );
}
