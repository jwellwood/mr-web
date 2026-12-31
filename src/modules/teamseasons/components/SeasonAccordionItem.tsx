import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '../../../components';
import { CustomAccordion } from '../../../components/accordion';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import SeasonAccordionTitle from './SeasonAccordionTitle';
import SeasonAwards from './SeasonAwards';
import SeasonSummary from './SeasonSummary';

interface Props {
  seasonId: string;
  name?: string;
  division?: string;
  position?: number;
  totalFinalPositions?: number;
  loading?: boolean;
}

export default function SeasonAccordionItem({
  seasonId,
  name,
  division,
  position,
  totalFinalPositions,
  loading,
}: Props) {
  const [hasOpened, setHasOpened] = useState(false);
  const { t } = useTranslation('teamseasons');
  return (
    <CustomAccordion
      isExpanded={false}
      onToggle={expanded => expanded && setHasOpened(true)}
      title={
        <>
          <SeasonAccordionTitle
            name={name || ''}
            division={division}
            position={position}
            totalFinalPositions={totalFinalPositions}
          />
        </>
      }
    >
      <>
        {hasOpened && (
          <>
            <AdminButtonWrapper>
              <CustomButton link={`season/${seasonId}`} textColor="primary">
                {t('BUTTONS.SEE_MORE')}
              </CustomButton>
            </AdminButtonWrapper>

            <SeasonSummary
              seasonId={seasonId}
              position={position}
              totalFinalPositions={totalFinalPositions}
              loading={loading}
            />

            <SeasonAwards seasonId={seasonId} loading={loading} />
          </>
        )}
      </>
    </CustomAccordion>
  );
}
