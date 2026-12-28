import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomButton, CustomTypography, SectionContainer } from '../../../components';
import { CustomAccordion } from '../../../components/accordion';
import { AppIcon } from '../../../components/icons';
import { IListItem, TextList } from '../../../components/lists';
import { CustomSkeleton } from '../../../components/loaders';
import { PresentationModal } from '../../../components/modals';
import AdminButtonWrapper from '../../buttons/admin-buttons/AdminButtonWrapper';

interface Props {
  title: string;
  helper?: string;
  steps: (IListItem & { done: boolean })[];
  loading: boolean;
  dismissedKey?: string;
  presentation?: 'accordion' | 'modal';
}

export default function CustomCheckList({
  title,
  steps,
  loading,
  dismissedKey,
  presentation = 'accordion',
}: Props) {
  const { t } = useTranslation('components');
  const [open, setOpen] = useState(true);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(dismissedKey || '') === 'true'
  );

  const onDismiss = () => {
    localStorage.setItem(dismissedKey || '', 'true');
    setDismissed(true);
  };

  const allDone = steps.every(step => step.done);

  if (dismissed) return null;

  const content = (
    <>
      <TextList
        data={steps.map(step => ({
          label: step.label,
          secondary: step.secondary,
          value: (
            <AppIcon
              icon={step.done ? 'check' : 'info'}
              color={step.done ? 'success' : 'warning'}
            />
          ),
        }))}
      />
      <AdminButtonWrapper>
        <CustomButton onClick={onDismiss} variant="text" color="primary">
          {t('MENU.DISMISS')}
        </CustomButton>
      </AdminButtonWrapper>
    </>
  );

  if (presentation === 'modal') {
    if (loading) return null;
    return (
      <PresentationModal title={title} open={open} onClose={() => setOpen(false)}>
        {content}
      </PresentationModal>
    );
  }

  const type = loading ? 'form' : allDone ? 'success' : 'warning';
  return (
    <SectionContainer type={type}>
      <CustomAccordion
        title={
          loading ? (
            <CustomSkeleton width="150px" />
          ) : (
            <CustomTypography bold color={allDone ? 'primary' : 'warning'}>
              <AppIcon icon={allDone ? 'check' : 'info'} /> {title}
            </CustomTypography>
          )
        }
        isExpanded={false}
      >
        {content}
      </CustomAccordion>
    </SectionContainer>
  );
}
