import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import ConfirmResultView from '../components/ConfirmResultView';
import { FETCH_RESULT } from '../graphql';
import { CONFIRM_RESULT } from '../graphql/CONFIRM_RESULT';

export default function ConfirmResult() {
  const { t } = useTranslation('results');
  const { resultId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const [confirmResult, { loading, error }] = useMutation(CONFIRM_RESULT);

  const updateConfirmation = async (isConfirmed: boolean, close: () => void) => {
    try {
      await confirmResult({
        variables: { resultId, isConfirmed },
        refetchQueries: [{ query: FETCH_RESULT, variables: { resultId } }],
      });
      dispatch(
        showAlert({
          text: t(isConfirmed ? 'ALERTS.CONFIRM_RESULT.SUCCESS' : 'ALERTS.DISPUTE_RESULT.SUCCESS'),
          type: 'success',
        })
      );
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.CONFIRM_RESULT.ERROR'), type: 'error' }));
    }
  };

  return (
    <ConfirmResultView
      onConfirm={close => updateConfirmation(true, close)}
      onDispute={close => updateConfirmation(false, close)}
      loading={loading}
      error={error}
    />
  );
}
