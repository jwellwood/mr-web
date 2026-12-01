import Drawer from '@mui/material/Drawer';
import { ReactNode, useState } from 'react';
import { theme } from '../../../theme';
import { AdminButton } from '../../buttons';
import DrawerHeader from '../bottom-drawer/DrawerHeader';

interface Props {
  children: ReactNode | ((close: () => void) => ReactNode);
  title: string;
  opener?: ReactNode;
  onOpen?: () => void;
  onClose?: () => void;
  onRequestClose?: (close: () => void) => void;
}

export default function FormModal({
  children,
  title,
  opener,
  onOpen,
  onClose,
  onRequestClose,
}: Props) {
  const [open, setOpen] = useState(false);

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  const requestClose = () => {
    if (onRequestClose) onRequestClose(handleClose);
    else handleClose();
  };

  return (
    <>
      <span
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
        style={{ cursor: 'pointer' }}
      >
        {opener || <AdminButton title={title} />}
      </span>
      <Drawer
        anchor="bottom"
        open={open}
        onClose={requestClose}
        sx={{ zIndex: 1300 }}
        slotProps={{
          paper: {
            sx: {
              borderTop: `1px solid ${theme.palette.secondary.light}`,
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              padding: '16px',
              paddingTop: '0px',
              maxHeight: '80vh',
              backgroundColor: theme.palette.secondary.main,
            },
          },
        }}
      >
        <DrawerHeader title={title} handleClose={requestClose} />
        {typeof children === 'function' ? children(handleClose) : children}
      </Drawer>
    </>
  );
}
