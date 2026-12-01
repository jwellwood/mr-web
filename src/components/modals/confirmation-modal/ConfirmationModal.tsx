import { Box, DialogContent, Stack } from '@mui/material';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogTitle from '@mui/material/DialogTitle';
import React, { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { TApolloError } from '../../../types/apollo';
import { SectionContainer } from '../../containers';
import { MutationError } from '../../errors';
import { AppIcon } from '../../icons';
import { Spinner } from '../../loaders';
import { CustomTypography } from '../../typography';

interface Props {
  title: string;
  loading: boolean;
  onConfirm: () => void;
  disabled?: boolean;
  error?: TApolloError;
  children?: React.ReactNode;
  btn?: ReactElement;
  open?: boolean;
  onClose?: () => void;
}

export default function ConfirmationModal({
  title,
  loading,
  onConfirm,
  disabled,
  error,
  children,
  btn,
  open,
  onClose,
}: Props) {
  const { t } = useTranslation('components');
  const [internalOpen, setInternalOpen] = React.useState(false);

  const handleClickOpen = () => {
    if (!disabled && !loading) {
      setInternalOpen(true);
    }
  };

  const handleClose = () => {
    setInternalOpen(false);
    onClose?.();
  };

  return (
    <>
      {btn && <div onClick={handleClickOpen}>{btn}</div>}
      <Dialog
        open={open ?? internalOpen}
        onClose={handleClose}
        sx={{ background: 'rgba(0,0,0,0.7)' }}
      >
        <SectionContainer>
          <DialogTitle id="form-dialog-title">
            <Stack spacing={1} sx={{ justifyContent: 'center', alignItems: 'center' }}>
              <AppIcon icon="pending" size={'40px'} color="primary" />
              <CustomTypography size="sm" bold color="data">
                {title || t('BUTTONS.CONFIRM')}
              </CustomTypography>
            </Stack>
          </DialogTitle>

          <DialogContent sx={{ minWidth: '300px' }}>
            <>
              {!loading ? (
                <CustomTypography color="label">{children}</CustomTypography>
              ) : (
                <Box sx={{ width: 280, height: 56 }}>
                  <Spinner />
                </Box>
              )}
            </>
            {error && <MutationError error={error} />}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} color="tertiary">
              {t('BUTTONS.CANCEL')}
            </Button>
            <Button
              type="submit"
              color="primary"
              onClick={onConfirm}
              disabled={disabled || loading}
            >
              {t('BUTTONS.CONFIRM')}
            </Button>
          </DialogActions>
        </SectionContainer>
      </Dialog>
    </>
  );
}
