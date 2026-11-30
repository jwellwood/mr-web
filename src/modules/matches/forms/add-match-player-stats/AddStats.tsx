import { ReactNode, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Spinner } from '../../../../components/loaders';
import { FormModal } from '../../../../components/modals';
import { AppDispatch, getTempMatch, getTempPlayers, setTmpPlayers } from '../../../../store';
import { TApolloError } from '../../../../types/apollo';
import { getGoalsOptions } from '../../helpers';
import { initPlayerInMatch } from '../add-match-players/state';
import AddMatchPlayerStatsForm from './AddMatchPlayerStatsForm';
import type { AddMatchPlayerStatsFormValues } from './schema';

interface Props {
  playerId: string;
  title: string;
  buttonElement: ReactNode;
  error?: TApolloError;
}

export default function AddStats({ playerId, title, buttonElement, error }: Props) {
  const currentMatch = useSelector(getTempMatch);
  const currentPlayers = useSelector(getTempPlayers);
  const dispatch: AppDispatch = useDispatch();

  const defaultValues: AddMatchPlayerStatsFormValues | null = useMemo(() => {
    const selectedPlayer = currentPlayers?.find(player => player.playerId === playerId);
    if (selectedPlayer) {
      return {
        ...selectedPlayer,
        matchPosition: selectedPlayer.matchPosition,
      } as AddMatchPlayerStatsFormValues;
    }
    return initPlayerInMatch as AddMatchPlayerStatsFormValues;
  }, [currentPlayers, playerId]);

  const onSubmit = (formData: AddMatchPlayerStatsFormValues, close: () => void) => {
    const playerIndex = currentPlayers?.findIndex(player => player.playerId === playerId);
    const selectedPlayer = currentPlayers?.find(player => player.playerId === playerId);
    const matchPlayersToUpdate = [...currentPlayers];

    if (!matchPlayersToUpdate || playerIndex === undefined || playerIndex < 0) {
      return;
    }

    const updated = {
      playerId,
      playerName: selectedPlayer?.playerName || '',
      ...formData,
    };

    matchPlayersToUpdate[playerIndex] = updated;

    dispatch(setTmpPlayers({ matchPlayers: matchPlayersToUpdate }));
    close();
  };

  const goalOptions = getGoalsOptions(currentMatch.teamGoals);
  const concededOptions = getGoalsOptions(currentMatch.opponentGoals);

  return (
    <>
      {defaultValues && currentPlayers?.length ? (
        <FormModal title={title} opener={buttonElement}>
          {close => (
            <AddMatchPlayerStatsForm
              defaultValues={defaultValues}
              onSubmit={data => onSubmit(data, close)}
              goalOptions={goalOptions}
              concededOptions={concededOptions}
              loading={false}
              error={error}
            />
          )}
        </FormModal>
      ) : (
        <Spinner />
      )}
    </>
  );
}
