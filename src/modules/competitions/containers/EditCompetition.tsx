import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_ORG } from '../../organization/graphql';
import { FETCH_ORG_SEASON } from '../../seasons/graphql';
import CompetitionForm from '../forms/CompetitionForm';
import type { CompetitionFormData } from '../forms/schema';
import { EDIT_COMPETITION, FETCH_COMPETITION, FETCH_COMPETITIONS } from '../graphql';
import { mapFormToEditCompetition, mapCompetitionToForm } from '../helpers/mapCompetitionForm';
import DeleteCompetition from './DeleteCompetition';

interface Props {
  competitionId: string;
  seasonId?: string;
  onDeleted?: () => void;
}

export default function EditCompetition(props: Props) {
  const { t } = useTranslation('competitions');

  return (
    <FormModal title={t('PAGES.EDIT_COMPETITION')}>
      {close => <EditCompetitionContent {...props} close={close} />}
    </FormModal>
  );
}

function EditCompetitionContent({
  competitionId,
  seasonId,
  onDeleted,
  close,
}: Props & { close: () => void }) {
  const { t } = useTranslation('competitions');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const { loading, error, data } = useQuery(FETCH_COMPETITION, {
    variables: { compId: competitionId },
  });

  const [updateCompetition, { loading: updateLoading, error: updateError }] = useMutation(
    EDIT_COMPETITION,
    {
      refetchQueries: [
        { query: FETCH_COMPETITION, variables: { compId: competitionId } },
        { query: FETCH_COMPETITIONS, variables: { orgId: orgId! } },
        { query: FETCH_ORG, variables: { orgId: orgId! } },
        ...(seasonId ? [{ query: FETCH_ORG_SEASON, variables: { orgId, seasonId } }] : []),
      ],
      awaitRefetchQueries: true,
    }
  );

  const defaultValues: CompetitionFormData | null = useMemo(
    () => (data?.competition ? mapCompetitionToForm(data.competition) : null),
    [data]
  );

  const onSubmit = async (formData: CompetitionFormData) => {
    try {
      const variables = mapFormToEditCompetition(formData, orgId!, competitionId);
      await updateCompetition({ variables });
      dispatch(showAlert({ text: t('ALERTS.EDIT_COMPETITION.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.EDIT_COMPETITION.ERROR'), type: 'error' }));
    }
  };

  if (error && !defaultValues) return <DataError error={error} />;
  if (!defaultValues) return <Spinner />;

  return (
    <>
      <CompetitionForm
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        loading={loading || updateLoading}
        error={error || updateError}
      />
      <DeleteCompetition
        competitionId={competitionId}
        seasonId={seasonId}
        onDeleted={() => {
          close();
          onDeleted?.();
        }}
      />
    </>
  );
}
