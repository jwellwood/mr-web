import { useTranslation } from 'react-i18next';
import { PageContainer } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { TApolloError } from '../../../types/apollo';
import AddTeamForm from '../forms/add-team/AddTeamForm';
import { TeamFormData } from '../forms/add-team/schema';

interface Props {
  onSubmit: (data: TeamFormData) => void;
  initializing: boolean;
  loading: boolean;
  defaultValues: TeamFormData;
  error?: TApolloError;
}

export default function AddTeamPage({
  onSubmit,
  initializing,
  loading,
  defaultValues,
  error,
}: Props) {
  const { t } = useTranslation('team');

  return (
    <PageContainer title={t('PAGES.ADD_TEAM')}>
      {initializing ? (
        <Spinner />
      ) : (
        <AddTeamForm
          onSubmit={onSubmit}
          loading={loading}
          defaultValues={defaultValues}
          error={error}
        />
      )}
    </PageContainer>
  );
}
