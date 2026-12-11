import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { showAlert } from '../../../store';
import { DELETE_ORG_SEASON, FETCH_ORG_SEASONS } from '../graphql';

export default function DeleteOrgSeason({
  seasonId,
  onDeleted,
}: {
  seasonId: string;
  onDeleted: () => void;
}) {
  const { t } = useTranslation('seasons');
  const { orgId } = useCustomParams();
  const dispatch = useDispatch();

  const [deleteOrgSeason, { loading, error }] = useMutation(DELETE_ORG_SEASON, {
    refetchQueries: [{ query: FETCH_ORG_SEASONS, variables: { orgId } }],
    awaitRefetchQueries: true,
    update(cache) {
      cache.evict({
        id: 'ROOT_QUERY',
        fieldName: 'ORG_SEASON',
        args: { orgId, seasonId: 'default' },
      });
    },
  });

  const onDelete = async () => {
    try {
      await deleteOrgSeason({ variables: { orgId: orgId!, orgSeasonId: seasonId } });
      dispatch(showAlert({ text: t('ALERTS.DELETE_SEASON.SUCCESS'), type: 'success' }));
      onDeleted();
    } catch (deleteError) {
      console.error(deleteError);
      dispatch(showAlert({ text: t('ALERTS.DELETE_SEASON.ERROR'), type: 'error' }));
    }
  };

  return (
    <DeleteModal title={t('PAGES.SEASON')} onDelete={onDelete} error={error} loading={loading} />
  );
}
