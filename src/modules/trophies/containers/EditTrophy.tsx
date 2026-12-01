import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError, NoDataText } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams, useSeasons } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_PLAYER_TROPHIES } from '../../players/graphql';
import TrophyForm from '../forms/TrophyForm';
import { EDIT_TROPHY, FETCH_TROPHIES, FETCH_TROPHY, type T_FETCH_TROPHY } from '../graphql';
import { mapFormToEditTrophyVariables, mapTrophyToForm } from '../helpers/mapTrophyForm';
import type { TrophyFormData } from '../schema';
import DeleteTrophy from './DeleteTrophy';

interface Props {
  trophy: T_FETCH_TROPHY['trophy'];
  onDeleted: () => void;
}

export default function EditTrophy({ trophy, onDeleted }: Props) {
  const { t } = useTranslation('trophies');

  return (
    <FormModal title={t('PAGES.EDIT_TROPHY')}>
      {close => <EditTrophyContent trophy={trophy} onDeleted={onDeleted} close={close} />}
    </FormModal>
  );
}

function EditTrophyContent({ trophy, onDeleted, close }: Props & { close: () => void }) {
  const { t } = useTranslation('trophies');
  const { t: tSeasons } = useTranslation('teamseasons');
  const { teamId, playerId } = useCustomParams();
  const trophyId = trophy._id;
  const dispatch: AppDispatch = useDispatch();
  const { seasonOptions, loading: loadingSeasons, error: seasonError } = useSeasons();
  const [editTrophy, { loading: editLoading, error: editError }] = useMutation(EDIT_TROPHY, {
    refetchQueries: [
      { query: FETCH_TROPHIES, variables: { teamId: teamId! } },
      { query: FETCH_TROPHY, variables: { trophyId } },
      ...(playerId ? [{ query: FETCH_PLAYER_TROPHIES, variables: { playerId } }] : []),
    ],
  });

  const onSubmit = async (formData: TrophyFormData) => {
    try {
      await editTrophy({
        variables: {
          teamId: teamId!,
          trophyId,
          ...mapFormToEditTrophyVariables(formData),
        },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT_TROPHY.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      dispatch(
        showAlert({
          text: error instanceof Error ? error.message : t('ALERTS.EDIT_TROPHY.ERROR'),
          type: 'error',
        })
      );
    }
  };

  if (seasonError) return <DataError error={seasonError} />;
  if (loadingSeasons) return <Spinner />;
  if (seasonOptions.length === 0) return <NoDataText>{tSeasons('NO_DATA.SEASONS')}</NoDataText>;

  const defaultValues = mapTrophyToForm(trophy, seasonOptions);
  const hasOrgTrophy = !!trophy.orgTrophyId;

  return (
    <>
      <TrophyForm
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        seasonOptions={seasonOptions}
        loading={editLoading}
        error={editError}
        hasOrgTrophy={hasOrgTrophy}
      />
      {!hasOrgTrophy && (
        <DeleteTrophy
          trophyId={trophyId}
          onDeleted={() => {
            close();
            onDeleted();
          }}
        />
      )}
    </>
  );
}
