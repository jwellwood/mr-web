import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import React, { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { theme } from '../../../theme';
import { CustomButton } from '../../buttons';
import { SectionContainer } from '../../containers';
import { CustomTypography } from '../../typography';

interface BaseProps {
  children: ReactNode | ((close: () => void) => ReactNode);
  title?: string | ReactNode;
  fullScreen?: boolean;
}

type Props = BaseProps &
  (
    | { buttonElement: React.ReactElement; open?: never; onClose?: never }
    | { buttonElement?: never; open: boolean; onClose: () => void }
  );

export default function PresentationModal({
  children,
  title,
  buttonElement,
  fullScreen = false,
  open,
  onClose,
}: Props) {
  const { t } = useTranslation('components');
  const [internalOpen, setInternalOpen] = React.useState(false);

  const handleClickOpen = () => {
    setInternalOpen(true);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setInternalOpen(false);
    }
  };

  return (
    <div>
      {buttonElement && (
        <div
          role="button"
          tabIndex={0}
          style={{
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
          }}
          onClick={handleClickOpen}
          onKeyDown={event => {
            if (
              event.target === event.currentTarget &&
              (event.key === 'Enter' || event.key === ' ')
            ) {
              event.preventDefault();
              handleClickOpen();
            }
          }}
        >
          {buttonElement}
        </div>
      )}
      <Dialog
        fullWidth
        fullScreen={fullScreen}
        open={open ?? internalOpen}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
        slotProps={{
          paper: {
            sx: {
              backgroundColor: theme.palette.dark.main,
              border: `2px solid ${theme.palette.secondary.main}`,
            },
          },
        }}
      >
        {title ? (
          <DialogTitle id="responsive-dialog-title">
            <CustomTypography color="label" bold>
              {title}
            </CustomTypography>
          </DialogTitle>
        ) : null}
        <DialogContent sx={{ root: { style: { padding: '0px 0px' } } }}>
          <SectionContainer>
            {typeof children === 'function' ? children(handleClose) : children}
          </SectionContainer>
        </DialogContent>
        <DialogActions>
          <CustomButton onClick={handleClose} variant="text" color="tertiary">
            {t('BUTTONS.CLOSE')}
          </CustomButton>
        </DialogActions>
      </Dialog>
    </div>
  );
}
