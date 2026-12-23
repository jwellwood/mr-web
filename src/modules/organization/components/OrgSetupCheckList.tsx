import { useTranslation } from 'react-i18next';
import { DataError } from '../../../components';
import { CustomCheckList } from '../../../components/lists';
import { useOrgSetupChecklist } from '../hooks/useOrgSetupChecklist';

const DISMISSED_KEY = 'org_setup_checklist_dismissed';

export default function OrgSetupChecklist() {
  const { t } = useTranslation('organization');

  const { steps, loading, error } = useOrgSetupChecklist();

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
