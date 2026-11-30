import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { NoDataText } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams, useNationality, useSeasons } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_SQUAD_LIST_BY_SEASON } from '../../squad/graphql';
import PlayerForm from '../forms/player-form/PlayerForm';
import { initialPlayerState, type PlayerFormData } from '../forms/player-form/schema';
import { ADD_PLAYER } from '../graphql';
import { mapFormToPlayer } from '../helpers/mapPlayerForm';

export default function AddPlayer() {
  const { t } = useTranslation('players');
  const { teamId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const { seasonId, seasonOptions, loading } = useSeasons();
  const { nationalityOptions } = useNationality();

  const [addPlayer, { loading: addLoading }] = useMutation(ADD_PLAYER, {
    refetchQueries: [{ query: FETCH_SQUAD_LIST_BY_SEASON, variables: { teamId, seasonId } }],
    onError: () => dispatch(showAlert({ text: t('ALERTS.ADD_PLAYER.ERROR'), type: 'error' })),
  });

  const onSubmit = async (formData: PlayerFormData, close: () => void) => {
    try {
      await addPlayer({ variables: { teamId: teamId!, ...mapFormToPlayer(formData) } });
      dispatch(showAlert({ text: t('ALERTS.ADD_PLAYER.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error("Couldn't add player: ", error);
      dispatch(showAlert({ text: t('ALERTS.ADD_PLAYER.ERROR'), type: 'error' }));
    }
  };
  const isLoading = loading || addLoading;

  const renderContent = (close: () => void) => {
    if (loading) return <Spinner />;
    if (!seasonOptions.length)
      return <NoDataText>{t('MESSAGES.ADD_SEASON_BEFORE_PLAYERS')}</NoDataText>;
    return (
      <PlayerForm
        defaultValues={initialPlayerState}
        onSubmit={data => onSubmit(data, close)}
        countryOptions={nationalityOptions}
        seasonOptions={seasonOptions}
        loading={isLoading}
      />
    );
  };

  return (
    <AdminButtonWrapper>
      <FormModal title={t('PAGES.ADD_PLAYER')}>{renderContent}</FormModal>
    </AdminButtonWrapper>
  );
}
