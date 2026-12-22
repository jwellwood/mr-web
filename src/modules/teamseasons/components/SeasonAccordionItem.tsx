import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomButton, CustomTypography, SectionContainer } from '../../../components';
import { CustomAccordion } from '../../../components/accordion';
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
          <SectionContainer
            title={
              <CustomButton variant="text" link={`season/${seasonId}`}>
                <CustomTypography bold color="primary">
                  {t('BUTTONS.SEE_MORE')}
                </CustomTypography>
              </CustomButton>
            }
          >
            <SeasonSummary
              seasonId={seasonId}
              position={position}
              totalFinalPositions={totalFinalPositions}
              loading={loading}
            />

            <SeasonAwards seasonId={seasonId} loading={loading} />
          </SectionContainer>
        )}
      </>
    </CustomAccordion>
  );
}
