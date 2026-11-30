import { useTranslation } from 'react-i18next';
import {
  CustomButton,
  CustomTypography,
  MutationError,
  SectionContainer,
} from '../../../components';
import { CustomGridContainer, CustomGridItem } from '../../../components/grids';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import ConfirmationModal from '../../../components/modals/confirmation-modal/ConfirmationModal';
import { TApolloError } from '../../../types/apollo';

interface Props {
  onConfirm: (close: () => void) => void;
  onDispute: (close: () => void) => void;
  loading: boolean;
  error?: TApolloError;
}

export default function ConfirmResultView({ onConfirm, onDispute, loading, error }: Props) {
  const { t } = useTranslation('results');
  return (
    <FormModal
      title={t('BUTTONS.CONFIRM')}
      opener={
        loading ? (
          <span onClick={event => event.stopPropagation()}>
            <Spinner />
          </span>
        ) : (
          <CustomButton color="tertiary">{t('BUTTONS.CONFIRM')}</CustomButton>
        )
      }
    >
      {close => (
        <SectionContainer>
          {error ? (
            <MutationError error={error} />
          ) : (
            <CustomGridContainer direction="row" spacing={3}>
              <CustomGridItem size={12}>
                <CustomButton
                  onClick={() => onConfirm(close)}
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={loading}
                >
                  {t('BUTTONS.CONFIRM')}
                </CustomButton>
              </CustomGridItem>
              <ConfirmationModal
                title={t('BUTTONS.DISPUTE')}
                loading={loading}
                onConfirm={() => onDispute(close)}
                btn={
                  <CustomTypography color="error" bold>
                    {t('BUTTONS.DISPUTE')}
                  </CustomTypography>
                }
              >
                {t('MESSAGES.DISPUTE_RESULT')}
              </ConfirmationModal>
            </CustomGridContainer>
          )}
        </SectionContainer>
      )}
    </FormModal>
  );
}
