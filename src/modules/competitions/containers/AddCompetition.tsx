import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { FormModal } from '../../../components/modals';
import { useCustomParams } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import { FETCH_ORG } from '../../organization/graphql';
import CompetitionForm from '../forms/CompetitionForm';
import { initialCompetitionState, type CompetitionFormData } from '../forms/schema';
import { ADD_COMPETITION, FETCH_COMPETITIONS } from '../graphql';
import { mapFormToAddCompetition } from '../helpers/mapCompetitionForm';

export default function AddCompetition() {
  const { t } = useTranslation('competitions');

  return (
    <AdminButtonWrapper>
      <FormModal title={t('PAGES.ADD_COMPETITION')}>
        {close => <AddCompetitionContent close={close} />}
      </FormModal>
    </AdminButtonWrapper>
  );
}

function AddCompetitionContent({ close }: { close: () => void }) {
  const { t } = useTranslation('competitions');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();

  const [addCompetition, { loading, error }] = useMutation(ADD_COMPETITION, {
    refetchQueries: [
      { query: FETCH_COMPETITIONS, variables: { orgId } },
      { query: FETCH_ORG, variables: { orgId } },
    ],
    awaitRefetchQueries: true,
  });

  const onSubmit = async (formData: CompetitionFormData) => {
    try {
      const variables = mapFormToAddCompetition(formData, orgId!);
      await addCompetition({ variables });
      dispatch(showAlert({ text: t('ALERTS.ADD_COMPETITION.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.ADD_COMPETITION.ERROR'), type: 'error' }));
    }
  };

  return (
    <CompetitionForm
      onSubmit={onSubmit}
      defaultValues={initialCompetitionState}
      loading={loading}
      error={error}
    />
  );
}
