import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_RESULT } from '../../results/graphql';
import type { T_FETCH_RESULT } from '../../results/graphql';
import AddGoalscorersForm from '../forms/add-goalscorers/AddGoalscorersForm';
import {
  addGoalscorersInitialFormState,
  type AddGoalscorersFormData,
} from '../forms/add-goalscorers/schema';
import { ADD_GOALSCORERS } from '../graphql';
import { useGoalscorerOptions } from '../hooks';

interface Props {
  teamId?: string;
  teamName?: string;
  teamGoals?: number;
  side: 'HOME' | 'AWAY';
  currentGoalscorers?: T_FETCH_RESULT['result']['homeGoalscorers'];
}

export default function AddGoalscorers({
  teamId,
  teamName,
  teamGoals = 0,
  side,
  currentGoalscorers,
}: Props) {
  const { t } = useTranslation('results');
  const { resultId, orgSeasonId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const { playerOptions, playersLoading } = useGoalscorerOptions(teamId!, orgSeasonId!);

  const defaultValues = currentGoalscorers?.length
    ? {
        goalscorers: currentGoalscorers
          .filter(goalscorer => goalscorer.playerId != null)
          .map(goalscorer => ({
            playerId: goalscorer.playerId!._id,
            goals: goalscorer.goals,
          })),
      }
    : addGoalscorersInitialFormState;

  const [addGoalscorers, { loading, error }] = useMutation(ADD_GOALSCORERS, {
    refetchQueries: [{ query: FETCH_RESULT, variables: { resultId } }],
  });

  const onSubmit = async (formData: AddGoalscorersFormData, close: () => void) => {
    try {
      await addGoalscorers({
        variables: {
          resultId: resultId!,
          data: { goalscorers: formData.goalscorers, side },
        },
      });
      dispatch(showAlert({ text: t('ALERTS.ADD_GOALSCORERS.SUCCESS'), type: 'success' }));
      close();
    } catch {
      dispatch(showAlert({ text: t('ALERTS.ADD_GOALSCORERS.ERROR'), type: 'error' }));
    }
  };

  const title = teamName
    ? `${t('BUTTONS.ADD_GOALSCORERS')} – ${teamName}`
    : t('BUTTONS.ADD_GOALSCORERS');

  return (
    <div style={{ margin: '8px' }}>
      <FormModal title={title}>
        {close => (
          <AddGoalscorersForm
            onSubmit={data => onSubmit(data, close)}
            defaultValues={defaultValues}
            playerOptions={playerOptions}
            teamGoals={teamGoals}
            loading={playersLoading || loading}
            error={error}
          />
        )}
      </FormModal>
    </div>
  );
}
