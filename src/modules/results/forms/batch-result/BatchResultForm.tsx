import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ControlledDateInput,
  ControlledSelectInput,
  CustomButton,
  CustomTypography,
  FormContainer,
  FormErrorMessage,
  type ISelectOptions,
} from '../../../../components';
import { CustomStack } from '../../../../components/grids';
import { TApolloError } from '../../../../types/apollo';
import { useResultInputs } from '../../../result/hooks/useResultInputs';
import BatchResultConfirmation from '../../components/BatchResultConfirmation';
import GameweekTeamsInput from './GameweekTeamsInput';
import { BatchResultSchema, BatchResultFormData, requiredFields } from './schema';

export type MatchRow = {
  _id?: string;
  homeTeam: string;
  awayTeam: string;
  kickoffTime?: string | null;
  homeGoals?: string | number;
  awayGoals?: string | number;
  isForfeit?: boolean;
  isBye?: boolean;
};

interface Props {
  onSubmit: (formData: BatchResultFormData) => void;
  orgSeasonOptions: ISelectOptions[];
  defaultValues: BatchResultFormData;
  loading: boolean;
  error?: TApolloError;
  confirmTitle?: string;
  originalCount?: number;
  fixedSeasonQueryId?: string;
  allowRetry?: boolean;
}

export default function BatchResultForm({
  onSubmit,
  defaultValues,
  orgSeasonOptions,
  loading,
  error,
  confirmTitle,
  originalCount,
  fixedSeasonQueryId,
  allowRetry = false,
}: Props) {
  const { t } = useTranslation('results');
  const {
    handleSubmit,
    control,
    formState: { errors, isDirty, isValid },
    reset,
  } = useForm({
    defaultValues,
    resolver: zodResolver(BatchResultSchema),
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({ name: 'matches', control });
  const currentCompetitionId = useWatch({ control, name: 'competitionId' });
  const currentSeasonId = useWatch({ control, name: 'orgSeasonId' });
  const currentRound = useWatch({ control, name: 'gameWeek' });
  const matchesRaw = useWatch({ control, name: 'matches' });
  const matches = useMemo(() => matchesRaw || [], [matchesRaw]);
  const currentValues = useWatch({ control });
  const {
    isCup,
    teamOptions,
    competitionOptions,
    roundOptions,
    loading: inputsLoading,
    error: inputsError,
  } = useResultInputs(currentCompetitionId, fixedSeasonQueryId || currentSeasonId);

  const showGameWeek = Boolean(currentCompetitionId);
  const gameWeekLabel = isCup ? t('LABELS.ROUND') : t('FORMS.LABELS.GAME_WEEK');
  const removedCount =
    originalCount !== undefined
      ? originalCount - matches.filter((m: MatchRow) => m._id).length
      : undefined;

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      submitBtn={{
        disabled: (!isDirty && !allowRetry) || !isValid,
        confirm: {
          show: true,
          title: confirmTitle || t('MESSAGES.RESULTS_TO_ADD'),
          content: (
            <BatchResultConfirmation
              results={currentValues as BatchResultFormData}
              teamOptions={teamOptions}
              removedCount={removedCount}
            />
          ),
        },
      }}
      onReset={() => reset(defaultValues)}
      loading={loading || inputsLoading}
      error={error || inputsError}
    >
      <ControlledDateInput
        control={control}
        name="date"
        label={t('FORMS.LABELS.DATE')}
        disableFuture={false}
        required={requiredFields.date}
      />
      <ControlledSelectInput
        control={control}
        name="orgSeasonId"
        label={t('FORMS.LABELS.SEASON')}
        options={orgSeasonOptions}
        required={requiredFields.orgSeasonId}
        disabled={!!fixedSeasonQueryId}
      />
      <ControlledSelectInput
        control={control}
        name="competitionId"
        label={t('FORMS.LABELS.COMPETITION')}
        options={competitionOptions || []}
        required={requiredFields.competitionId}
        disabled={!!fixedSeasonQueryId}
      />
      {showGameWeek ? (
        <ControlledSelectInput
          control={control}
          name="gameWeek"
          label={gameWeekLabel}
          options={roundOptions}
          required={requiredFields.gameWeek}
        />
      ) : null}

      {errors.matches ? <FormErrorMessage error={errors.matches} /> : null}
      {currentSeasonId && currentRound ? (
        <>
          {' '}
          <CustomStack direction="row" justify="space-between">
            <CustomTypography>
              {t('MESSAGES.MATCHES_ADDED')}{' '}
              <CustomTypography bold color="data">
                {matches.length}
              </CustomTypography>
            </CustomTypography>
            <CustomButton
              color="info"
              onClick={() =>
                append({
                  homeTeam: '',
                  awayTeam: '',
                  homeGoals: 0,
                  awayGoals: 0,
                  kickoffTime: '09:00',
                })
              }
            >
              {t('BUTTONS.ADD_MATCH')}
            </CustomButton>
          </CustomStack>
          {fields.map((f, idx) => {
            const excludedTeams = matches
              .flatMap((m, i) => (i === idx ? [] : [m?.homeTeam, m?.awayTeam]))
              .filter(Boolean) as string[];

            const currentHome = matches[idx]?.homeTeam as string | undefined;
            const currentAway = matches[idx]?.awayTeam as string | undefined;

            return (
              <GameweekTeamsInput
                key={f.id}
                index={idx}
                control={control}
                teamOptions={teamOptions || []}
                remove={remove}
                excludedTeams={excludedTeams}
                currentHome={currentHome}
                currentAway={currentAway}
                isBye={Boolean(matches[idx]?.isBye)}
                isCup={isCup}
              />
            );
          })}
        </>
      ) : null}
    </FormContainer>
  );
}
