import { Alert } from '@mui/material';
import React from 'react';
import { theme } from '../../../theme';
import { CustomStack } from '../../grids';
import { AppIcon } from '../../icons';
import CustomTypography from '../custom-typography/CustomTypography';

interface Props {
  children: React.ReactNode;
  link?: string;
}

export default function NoDataText({ children, link }: Props) {
  return (
    <Alert
      // severity="warning"
      // variant="outlined"
      icon={false}
      sx={{
        background: theme.palette.dark.main,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <CustomStack>
        <CustomTypography color="label" bold link={link} align="center">
          {children}
        </CustomTypography>
        <AppIcon icon="loading" color="secondary" size="50px" />
      </CustomStack>
    </Alert>
  );
}
