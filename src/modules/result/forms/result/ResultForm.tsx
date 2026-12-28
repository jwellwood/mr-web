import { zodResolver } from '@hookform/resolvers/zod';
import { isFuture } from 'date-fns';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  ControlledDateInput,
  ControlledSelectInput,
  ControlledSwitchInput,
  FormContainer,
  ISelectOptions,
  SectionContainer,
} from '../../../../components';
import { CustomGridContainer, CustomGridItem } from '../../../../components/grids';
import { TApolloError } from '../../../../types/apollo';
import { getNumberOptions } from '../../../../utils';
import ResultConfirmation from '../../components/ResultConfirmation';
import { getKickoffTimeOptions } from '../../helpers/getKickoffTimeOptions';
import { useResultInputs, useResultEffects } from '../../hooks';
import type { ResultFormData } from './schema';
import { requiredFields, ResultSchema } from './schema';

interface Props {
  onSubmit: (formData: ResultFormData) => void;
  orgSeasonOptions: ISelectOptions[];
  defaultValues: ResultFormData;
  loading: boolean;
  error?: TApolloError;
  fixedSeasonQueryId?: string;
}

export default function ResultForm({
  onSubmit,
  defaultValues,
  orgSeasonOptions,
  loading,
  error,
  fixedSeasonQueryId,
}: Props) {
  const { t } = useTranslation('results');

  const {
    handleSubmit,
    control,
    clearErrors,
    setValue,
    formState: { isDirty, isValid },
    reset,
  } = useForm<ResultFormData>({
    defaultValues,
    resolver: zodResolver(ResultSchema),
    mode: 'onChange',
  });

  const currentDate = useWatch({ control, name: 'date' });
  const isFutureMatch = isFuture(new Date(currentDate));
  const currentSeasonId = useWatch({ control, name: 'orgSeasonId' });
  const currentCompetitionId = useWatch({ control, name: 'competitionId' });
  const currentGameweek = useWatch({ control, name: 'gameWeek' });
  const {
    loading: inputsLoading,
    error: inputsError,
    competitionOptions,
    teamOptions,
    roundOptions,
    decisionOptions,
    winnerSideOptions,
    isCup,
  } = useResultInputs(currentCompetitionId, fixedSeasonQueryId || currentSeasonId);
  // Cup specific
  const isBye = useWatch({ control, name: 'isBye' });
  const currentValues = useWatch({ control });

  const showGameWeek = Boolean(currentCompetitionId);

  useResultEffects({
    currentCompetitionId,
    currentSeasonId,
    isBye,
    isCup,
    setValue,
    clearErrors,
  });

  return (
    <FormContainer
      onSubmit={handleSubmit(onSubmit)}
      onReset={() => reset(defaultValues)}
      submitBtn={{
        disabled: !isValid || !isDirty,
        confirm: {
          show: true,
          content: (
            <ResultConfirmation
              result={currentValues as ResultFormData}
              teamOptions={teamOptions}
            />
          ),
        },
      }}
      loading={loading || inputsLoading}
      error={error || inputsError}
    >
      <SectionContainer title={t('FORMS.HEADERS.MATCH')} type="form">
        <ControlledDateInput
          control={control}
          name="date"
          label={t('FORMS.LABELS.DATE')}
          disableFuture={false}
          required={requiredFields.date}
        />
        <ControlledSelectInput
          control={control}
          name="kickoffTime"
          label={t('FORMS.LABELS.KICKOFF_TIME')}
          options={getKickoffTimeOptions()}
          required={requiredFields.kickoffTime}
        />
        <ControlledSelectInput
          control={control}
          name="orgSeasonId"
          label={t('FORMS.LABELS.SEASON')}
          options={orgSeasonOptions}
          required={requiredFields.orgSeasonId}
          disabled={!!fixedSeasonQueryId}
        />
        <SectionContainer title={t('FORMS.HEADERS.COMPETITION')} type="info">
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
              label={t('FORMS.LABELS.GAME_WEEK')}
              options={roundOptions}
              required={requiredFields.gameWeek}
            />
          ) : null}
          {isCup ? (
            <ControlledSwitchInput
              control={control}
              name="isBye"
              label={t('FORMS.LABELS.IS_BYE')}
            />
          ) : null}
        </SectionContainer>
      </SectionContainer>

      {currentCompetitionId && currentSeasonId && currentGameweek ? (
        <SectionContainer title={t('FORMS.HEADERS.RESULT')} type="info">
          <CustomGridContainer>
            <CustomGridItem size={isBye ? 12 : 9}>
              <ControlledSelectInput
                control={control}
                name="homeTeam"
                label={t(isBye ? 'FORMS.LABELS.BYE_TEAM' : 'FORMS.LABELS.HOME_TEAM')}
                options={teamOptions}
                required={requiredFields.homeTeam}
              />
            </CustomGridItem>
            <CustomGridItem size={isBye ? 12 : 3}>
              {!isFutureMatch && !isBye && (
                <ControlledSelectInput
                  control={control}
                  disabled={isBye}
                  name="homeGoals"
                  label={t('FORMS.LABELS.HOME_GOALS')}
                  options={getNumberOptions(50, 0)}
                  required={requiredFields.homeGoals}
                />
              )}
            </CustomGridItem>
            {!isBye ? (
              <CustomGridItem size={isBye ? 12 : 9}>
                {
                  <ControlledSelectInput
                    control={control}
                    disabled={isBye}
                    name="awayTeam"
                    label={t('FORMS.LABELS.AWAY_TEAM')}
                    options={teamOptions}
                    required={requiredFields.awayTeam}
                  />
                }
              </CustomGridItem>
            ) : null}
            {!isBye ? (
              <CustomGridItem size={isBye ? 12 : 3}>
                {!isFutureMatch && (
                  <ControlledSelectInput
                    control={control}
                    disabled={isBye}
                    name="awayGoals"
                    label={t('FORMS.LABELS.AWAY_GOALS')}
                    options={getNumberOptions(50, 0)}
                    required={requiredFields.awayGoals}
                  />
                )}
              </CustomGridItem>
            ) : null}
          </CustomGridContainer>

          {!isBye ? (
            <ControlledSwitchInput
              control={control}
              name="isForfeit"
              label={t('FORMS.LABELS.FORFEIT')}
            />
          ) : null}
          {isCup && !isBye && currentValues.homeGoals === currentValues.awayGoals ? (
            <>
              <ControlledSelectInput
                control={control}
                name="decision"
                label={t('FORMS.LABELS.DECISION')}
                options={decisionOptions}
                required={requiredFields.decision}
              />
              <ControlledSelectInput
                control={control}
                name="winnerSide"
                label={t('FORMS.LABELS.WINNER_SIDE')}
                options={winnerSideOptions}
                required={requiredFields.winnerSide}
              />
            </>
          ) : null}
        </SectionContainer>
      ) : null}
    </FormContainer>
  );
}
