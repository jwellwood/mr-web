import Drawer from '@mui/material/Drawer';
import { ReactNode, useState } from 'react';
import { theme } from '../../../theme';
import { AdminButton } from '../../buttons';
import DrawerHeader from '../bottom-drawer/DrawerHeader';

interface Props {
  children: ReactNode | ((close: () => void) => ReactNode);
  title: string;
  opener?: ReactNode;
  onClose?: () => void;
}

export default function FormModal({ children, title, opener, onClose }: Props) {
  const [open, setOpen] = useState(false);

  const handleClose = () => {
    setOpen(false);
    onClose?.();
  };

  return (
    <>
      <span onClick={() => setOpen(true)} style={{ cursor: 'pointer' }}>
        {opener || <AdminButton title={title} />}
      </span>
      <Drawer
        anchor="bottom"
        open={open}
        onClose={handleClose}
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
        <DrawerHeader title={title} handleClose={handleClose} />
        {typeof children === 'function' ? children(handleClose) : children}
      </Drawer>
    </>
  );
}
