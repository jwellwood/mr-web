import { useApolloClient, useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { showAlert } from '../../../store';
import { FETCH_RESULTS } from '../../results/graphql';
import { FETCH_ORG_SEASONS } from '../../seasons/graphql';
import { FETCH_LEAGUE_TABLES } from '../../tables/graphql';
import { DELETE_RESULT } from '../graphql';

interface Props {
  resultId: string;
  orgSeasonId: string;
  competitionId: string;
  onDeleted: () => void;
  onSubmittingChange: (submitting: boolean) => void;
  disabled: boolean;
}

export default function DeleteResult({
  resultId,
  orgSeasonId,
  competitionId,
  onDeleted,
  onSubmittingChange,
  disabled,
}: Props) {
  const { t } = useTranslation('results');
  const { orgId } = useCustomParams();
  const dispatch = useDispatch();
  const client = useApolloClient();
  const [deleteResult, { loading, error }] = useMutation(DELETE_RESULT);

  const onDelete = async () => {
    onSubmittingChange(true);
    try {
      await deleteResult({ variables: { orgId: orgId!, resultId } });
    } catch (deleteError) {
      console.error(deleteError);
      dispatch(showAlert({ text: t('ALERTS.DELETE.ERROR'), type: 'error' }));
      onSubmittingChange(false);
      return;
    }

    try {
      client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'RESULT', args: { resultId } });
      client.cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'RESULTS',
        args: { orgId, orgSeasonId, competitionId },
      });
      client.cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'LEAGUE_TABLE_DATA',
        args: { orgId, orgSeasonId, compId: competitionId },
      });
      client.cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'RESULTS',
        args: { orgId, orgSeasonId: 'default', competitionId },
      });
      client.cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'LEAGUE_TABLE_DATA',
        args: { orgId, orgSeasonId: 'default', compId: competitionId },
      });
      await Promise.all([
        client.query({
          query: FETCH_ORG_SEASONS,
          variables: { orgId: orgId! },
          fetchPolicy: 'network-only',
        }),
        client.query({
          query: FETCH_RESULTS,
          variables: { orgId: orgId!, orgSeasonId, competitionId },
          fetchPolicy: 'network-only',
        }),
        client.query({
          query: FETCH_LEAGUE_TABLES,
          variables: { orgId: orgId!, orgSeasonId, compId: competitionId },
          fetchPolicy: 'network-only',
        }),
      ]);
      dispatch(showAlert({ text: t('ALERTS.DELETE.SUCCESS'), type: 'success' }));
    } catch (refreshError) {
      console.error(refreshError);
      dispatch(showAlert({ text: t('ALERTS.DELETE.REFRESH_ERROR'), type: 'error' }));
    } finally {
      onSubmittingChange(false);
      onDeleted();
    }
  };

  return (
    <DeleteModal
      title={t('PAGES.RESULT')}
      onDelete={onDelete}
      error={error}
      loading={loading || disabled}
      disabled={disabled}
    />
  );
}
