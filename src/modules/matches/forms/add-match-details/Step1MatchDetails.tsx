import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { ISelectOptions, NoDataText } from '../../../../components';
import { useCustomParams } from '../../../../hooks';
import { AppDispatch, getTempMatch, setTmpMatch } from '../../../../store';
import { TApolloError } from '../../../../types/apollo';
import { useMatchDetailsInput } from '../../hooks/useMatchDetailsInput';
import { ITempMatch } from '../../types';
import { mapTempMatchToFormData } from '../mappers';
import AddMatchDetailsForm from './AddMatchDetailsForm';
import { AddMatchDetailsFormValues } from './schema';

interface Props {
  onNextClick: () => void;
  loading: boolean;
  error?: TApolloError;
}

export default function Step1MatchDetails({ onNextClick, loading, error }: Props) {
  const { t } = useTranslation('matches');
  const { teamId } = useCustomParams();
  const {
    seasonOptions,
    opponentOptions,
    competitionOptions,
    loading: inputLoading,
    error: inputError,
    dataFetched,
  } = useMatchDetailsInput();
  const dispatch: AppDispatch = useDispatch();
  const currentTempMatch = useSelector(getTempMatch);

  const onSubmit = (formData: AddMatchDetailsFormValues) => {
    const teamName =
      (opponentOptions.find((opp: ISelectOptions) => opp.value === teamId)?.label as string) || '';
    const opponentName =
      (opponentOptions.find((opp: ISelectOptions) => opp.value === formData.opponentId)
        ?.label as string) || '';
    const competitionName =
      (competitionOptions.find((comp: ISelectOptions) => comp.value === formData.competitionId)
        ?.label as string) || '';

    const payload: ITempMatch = {
      ...currentTempMatch,
      ...formData,
      teamId: teamId!,
      teamBadgeUrl: currentTempMatch?.teamBadgeUrl ?? '',
      opponentBadgeUrl: currentTempMatch?.opponentBadgeUrl ?? '',
      teamName,
      opponentName,
      competitionName,
      date: formData.date instanceof Date ? formData.date.toISOString() : formData.date,
      decision: formData.decision ?? undefined,
      winnerSide: formData.winnerSide ?? undefined,
    };

    dispatch(setTmpMatch(payload));
    onNextClick();
  };

  const isLoading = loading || inputLoading;

  // Only show no-data messages after data has been fetched
  // Options arrays always have at least the empty option, so length <= 1 means no real data
  if (dataFetched && !isLoading) {
    if (seasonOptions.length <= 1) {
      return <NoDataText>{t('MESSAGES.ADD_SEASON_FIRST')}</NoDataText>;
    }
    if (competitionOptions.length <= 1) {
      return <NoDataText>{t('MESSAGES.ADD_COMPETITION_FIRST')}</NoDataText>;
    }
  }

  return (
    <AddMatchDetailsForm
      onSubmit={onSubmit}
      defaultValues={mapTempMatchToFormData(currentTempMatch)}
      seasonOptions={seasonOptions}
      opponentOptions={opponentOptions}
      competitionOptions={competitionOptions}
      loading={isLoading}
      error={inputError || error}
    />
  );
}
