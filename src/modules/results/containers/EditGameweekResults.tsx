import { useApolloClient, useMutation } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { CustomButton, DataError, NoDataText } from '../../../components';
import { APP_ICONS, AppIcon } from '../../../components/icons';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { useOrgSeasonOptions } from '../../seasons/hooks/useOrgSeasonOptions';
import { FETCH_LEAGUE_TABLES } from '../../tables/graphql';
import BatchResultForm from '../forms/batch-result/BatchResultForm';
import { type BatchResultFormData } from '../forms/batch-result/schema';
import { ResultFormData } from '../forms/result/schema';
import { ADD_RESULT, DELETE_RESULT, EDIT_RESULT, FETCH_RESULTS, T_FETCH_RESULTS } from '../graphql';
import {
  getGameweekChanges,
  mapFormToAddResult,
  mapFormToEditResult,
  mapResultsToBatchForm,
} from '../helpers/mapResultForm';

interface Props {
  gameweekResults: T_FETCH_RESULTS['results'];
  seasonQueryId: string;
}

export default function EditGameweekResults(props: Props) {
  const { t } = useTranslation('results');
  const [submitting, setSubmitting] = useState(false);

  return (
    <span onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
      <FormModal
        title={t('PAGES.EDIT_ROUND')}
        opener={
          <CustomButton variant="text" color="secondary">
            <AppIcon icon={APP_ICONS.EDIT} size="16px" color="warning" />
            {t('LINKS.EDIT_GAMEWEEK')}
          </CustomButton>
        }
        onRequestClose={close => {
          if (!submitting) close();
        }}
      >
        {close => (
          <EditGameweekContent
            {...props}
            close={close}
            submitting={submitting}
            setSubmitting={setSubmitting}
          />
        )}
      </FormModal>
    </span>
  );
}

function EditGameweekContent({
  gameweekResults,
  seasonQueryId,
  close,
  submitting,
  setSubmitting,
}: Props & { close: () => void; submitting: boolean; setSubmitting: (value: boolean) => void }) {
  const { t } = useTranslation('results');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const client = useApolloClient();
  const { orgSeasonOptions, loading: orgSeasonsLoading, error } = useOrgSeasonOptions();
  const [originalResults] = useState(gameweekResults);
  const [defaultValues] = useState(() =>
    originalResults.length ? mapResultsToBatchForm(originalResults) : null
  );
  const [addResult] = useMutation(ADD_RESULT);
  const [editResult] = useMutation(EDIT_RESULT);
  const [deleteResult] = useMutation(DELETE_RESULT);

  const onSubmit = async (formData: BatchResultFormData) => {
    setSubmitting(true);
    const { toAdd, toUpdate, toDelete } = getGameweekChanges(originalResults, formData);
    const makeSingle = (match: BatchResultFormData['matches'][number]): ResultFormData => ({
      date: formData.date,
      kickoffTime: match.kickoffTime || formData.kickoffTime,
      gameWeek: formData.gameWeek,
      competitionId: formData.competitionId,
      orgSeasonId: formData.orgSeasonId,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      homeGoals: match.homeGoals ?? 0,
      awayGoals: match.awayGoals ?? 0,
      isForfeit: match.isForfeit ?? false,
      isBye: match.isBye,
    });

    let operations: Promise<unknown>[];
    try {
      const additions = toAdd.map(match =>
        mapFormToAddResult(makeSingle(match), orgId!, formData.orgSeasonId)
      );
      const updates = toUpdate.map(({ _id, match }) => {
        const original = originalResults.find(result => result._id === _id);
        return mapFormToEditResult(
          {
            ...makeSingle(match),
            decision: original?.decision ?? null,
            winnerSide: original?.winnerSide ?? null,
          },
          orgId!,
          _id
        );
      });
      operations = [
        ...additions.map(variables => Promise.resolve().then(() => addResult({ variables }))),
        ...updates.map(variables => Promise.resolve().then(() => editResult({ variables }))),
        ...toDelete.map(resultId =>
          Promise.resolve().then(() => deleteResult({ variables: { orgId: orgId!, resultId } }))
        ),
      ];
    } catch (saveError) {
      console.error(saveError);
      dispatch(showAlert({ text: t('ALERTS.EDIT_GAMEWEEK.ERROR'), type: 'error' }));
      setSubmitting(false);
      return;
    }

    const outcomes = await Promise.allSettled(operations);
    const failed = outcomes.filter(outcome => outcome.status === 'rejected');
    failed.forEach(outcome => {
      if (outcome.status === 'rejected') console.error(outcome.reason);
    });
    try {
      const contexts = [
        { seasonId: seasonQueryId, competitionId: originalResults[0].competitionId._id },
        ...(formData.orgSeasonId !== originalResults[0].orgSeasonId._id ||
        formData.competitionId !== originalResults[0].competitionId._id
          ? [{ seasonId: formData.orgSeasonId, competitionId: formData.competitionId }]
          : []),
      ];
      const uniqueContexts = contexts.filter(
        (context, index) =>
          contexts.findIndex(
            other =>
              other.seasonId === context.seasonId && other.competitionId === context.competitionId
          ) === index
      );
      uniqueContexts.forEach(({ seasonId, competitionId }) => {
        const otherSeasonId =
          seasonId === 'default' ? originalResults[0].orgSeasonId._id : 'default';
        if (
          uniqueContexts.some(
            context => context.seasonId === otherSeasonId && context.competitionId === competitionId
          )
        ) {
          return;
        }
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'RESULTS',
          args: { orgId: orgId!, orgSeasonId: otherSeasonId, competitionId },
        });
        client.cache.evict({
          id: 'ROOT_QUERY',
          fieldName: 'LEAGUE_TABLE_DATA',
          args: { orgId: orgId!, orgSeasonId: otherSeasonId, compId: competitionId },
        });
      });
      await Promise.all(
        uniqueContexts.flatMap(({ seasonId, competitionId }) => [
          client.query({
            query: FETCH_RESULTS,
            variables: { orgId: orgId!, orgSeasonId: seasonId, competitionId },
            fetchPolicy: 'network-only',
          }),
          client.query({
            query: FETCH_LEAGUE_TABLES,
            variables: { orgId: orgId!, orgSeasonId: seasonId, compId: competitionId },
            fetchPolicy: 'network-only',
          }),
        ])
      );
      dispatch(
        showAlert({
          text: failed.length
            ? t('ALERTS.EDIT_GAMEWEEK.PARTIAL', {
                saved: outcomes.length - failed.length,
                failed: failed.length,
              })
            : t('ALERTS.EDIT_GAMEWEEK.SUCCESS'),
          type: failed.length ? 'error' : 'success',
        })
      );
    } catch (refreshError) {
      console.error(refreshError);
      dispatch(showAlert({ text: t('ALERTS.EDIT_GAMEWEEK.REFRESH_ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
      close();
    }
  };

  if (error) return <DataError error={error} />;
  if (!defaultValues) return <NoDataText>{t('NO_DATA.RESULTS')}</NoDataText>;

  return (
    <BatchResultForm
      onSubmit={onSubmit}
      defaultValues={defaultValues}
      loading={submitting || orgSeasonsLoading}
      orgSeasonOptions={orgSeasonOptions}
      confirmTitle={t('MESSAGES.GAMEWEEK_CHANGES')}
      originalCount={originalResults.length}
    />
  );
}
