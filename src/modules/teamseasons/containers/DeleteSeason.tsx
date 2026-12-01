import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DeleteModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_TROPHIES } from '../../trophies/graphql';
import { DELETE_SEASON, FETCH_SEASONS, FETCH_SEASONS_POSITION } from '../graphql';

interface Props {
  seasonId: string;
  onDeleted: () => void;
}

export default function DeleteSeason({ seasonId, onDeleted }: Props) {
  const { t } = useTranslation('teamseasons');
  const { teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const [deleteSeason, { error, loading }] = useMutation(DELETE_SEASON, {
    refetchQueries: [
      { query: FETCH_TROPHIES, variables: { teamId: teamId! } },
      { query: FETCH_SEASONS, variables: { teamId: teamId! } },
      { query: FETCH_SEASONS_POSITION, variables: { teamId: teamId! } },
    ],
  });

  const onDelete = async () => {
    try {
      await deleteSeason({ variables: { teamId: teamId!, seasonId } });
      dispatch(showAlert({ text: t('ALERTS.DELETE_SEASON.SUCCESS'), type: 'success' }));
      onDeleted();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.DELETE_SEASON.ERROR'), type: 'error' }));
    }
  };

  return <DeleteModal title="Season" error={error} onDelete={onDelete} loading={loading} />;
}
