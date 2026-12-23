import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import { CustomCheckList } from '../../../components/lists';
import { useTeamSetupChecklist } from '../hooks/useTeamSetupChecklist';

const DISMISSED_KEY = 'team_setup_checklist_dismissed';

export default function TeamSetupChecklist() {
  const { t } = useTranslation('team');
  const { steps, loading, error } = useTeamSetupChecklist();

  if (error && localStorage.getItem(DISMISSED_KEY) !== 'true') return <DataError error={error} />;

  return (
    <CustomCheckList
      title={t('CHECKLIST.TITLE')}
      steps={steps}
      loading={loading}
      dismissedKey={DISMISSED_KEY}
      presentation="modal"
    />
  );
}
