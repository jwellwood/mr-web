import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import React, { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '../../buttons';
import { SectionContainer } from '../../containers';
import { CustomTypography } from '../../typography';

interface Props {
  children: ReactNode | ((close: () => void) => ReactNode);
  title?: string | ReactNode;
  buttonElement: React.ReactElement;
  fullScreen?: boolean;
}

export default function PresentationModal({
  children,
  title,
  buttonElement,
  fullScreen = false,
}: Props) {
  const { t } = useTranslation('components');
  const [open, setOpen] = React.useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <div>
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
      <Dialog
        fullWidth
        fullScreen={fullScreen}
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        {title ? (
          <DialogTitle id="responsive-dialog-title">
            <CustomTypography color="secondary" bold>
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
