import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { showAlert } from '../../../store';
import { FETCH_ORG } from '../../organization/graphql';
import { FETCH_ORG_SEASON } from '../../seasons/graphql';
import { DELETE_COMPETITION, FETCH_COMPETITIONS } from '../graphql';

interface Props {
  competitionId: string;
  seasonId?: string;
  onDeleted: () => void;
}

export default function DeleteCompetition({ competitionId, seasonId, onDeleted }: Props) {
  const { t } = useTranslation('competitions');
  const { orgId } = useCustomParams();
  const dispatch = useDispatch();

  const [deleteCompetition, { loading, error }] = useMutation(DELETE_COMPETITION, {
    refetchQueries: [
      { query: FETCH_COMPETITIONS, variables: { orgId } },
      { query: FETCH_ORG, variables: { orgId } },
      ...(seasonId ? [{ query: FETCH_ORG_SEASON, variables: { orgId, seasonId } }] : []),
    ],
    awaitRefetchQueries: true,
  });

  const onDelete = async () => {
    try {
      await deleteCompetition({ variables: { orgId: orgId!, competitionId } });
      dispatch(showAlert({ text: t('ALERTS.DELETE_COMPETITION.SUCCESS'), type: 'success' }));
      onDeleted();
    } catch (deleteError) {
      console.error(deleteError);
      dispatch(showAlert({ text: t('ALERTS.DELETE_COMPETITION.ERROR'), type: 'error' }));
    }
  };

  return (
    <DeleteModal
      title={t('PAGES.COMPETITION')}
      onDelete={onDelete}
      error={error}
      loading={loading}
    />
  );
}
