import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../../components';
import { FormModal } from '../../../components/modals';
import { TApolloError } from '../../../types/apollo';
import RequestAccessForm from '../forms/request-admin-access/RequestAccessForm';
import { RequestAccessData } from '../forms/request-admin-access/schema';
import FindEntity from './FindEntity';
import RenderEntityList from './RenderEntityList';

export interface RequestAdminEntity {
  id: string;
  name: string;
  city?: string | null;
  country?: string | null;
  badge?: string | null;
}

interface Props {
  type: 'org' | 'team';
  results?: RequestAdminEntity[];
  searchLoading: boolean;
  searchError?: TApolloError;
  submitLoading: boolean;
  onSearch: (filter: string) => void;
  // Resolves true when access was granted, which closes the modal
  onSubmit: (id: string, code: string) => Promise<boolean>;
}

export default function RequestAdminModal({
  type,
  results,
  searchLoading,
  searchError,
  submitLoading,
  onSearch,
  onSubmit,
}: Props) {
  const { t } = useTranslation('admin');
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<RequestAdminEntity | null>(null);

  const handleClose = () => {
    setSelected(null);
    setSearchTerm('');
  };

  const handleSearch = ({ teamName }: { teamName: string }) => {
    setSearchTerm(teamName);
    onSearch(teamName.trim());
  };

  const handleSubmit = async ({ accessCode }: RequestAccessData, close: () => void) => {
    if (selected && (await onSubmit(selected.id, accessCode))) {
      close();
    }
  };

  return (
    <FormModal
      onClose={handleClose}
      title={t(
        type === 'org' ? 'HEADERS.REQUEST_ORG_ADMIN_ACCESS' : 'HEADERS.REQUEST_TEAM_ADMIN_ACCESS'
      )}
    >
      {close => (
        <SectionContainer>
          {selected ? (
            <>
              <SectionContainer
                title={t(type === 'org' ? 'FORMS.CHECKLIST.STEP_1_ORG' : 'FORMS.CHECKLIST.STEP_1')}
              >
                <RenderEntityList
                  results={results}
                  searchTerm={searchTerm}
                  searchLoading={searchLoading}
                  type={type}
                />
              </SectionContainer>
              <SectionContainer title={t('FORMS.CHECKLIST.STEP_2')}>
                <RequestAccessForm
                  type={type}
                  defaultValues={{ accessCode: '' }}
                  onSubmit={data => handleSubmit(data, close)}
                  loading={submitLoading}
                />
              </SectionContainer>
            </>
          ) : (
            <SectionContainer
              title={t(type === 'org' ? 'FORMS.CHECKLIST.STEP_1_ORG' : 'FORMS.CHECKLIST.STEP_1')}
            >
              <FindEntity
                searchTerm={searchTerm}
                searchLoading={searchLoading}
                error={searchError}
                type={type}
                results={results}
                setSelected={setSelected}
                handleSearch={handleSearch}
              />
            </SectionContainer>
          )}
        </SectionContainer>
      )}
    </FormModal>
  );
}
