import { blueGrey } from '@mui/material/colors';
import type { Theme } from '@mui/material/styles';

export const MuiInputBase = {
  styleOverrides: {
    root: ({ theme }: { theme: Theme }) => ({
      fontWeight: 'bold',
      color: '#fff',
      '&.Mui-focused:after': {
        borderBottomColor: theme.palette.success.main,
      },
      '& input.Mui-disabled': {
        color: blueGrey[700],
        WebkitTextFillColor: blueGrey[700],
      },
    }),
  },
};

export const MuiPickersInputBase = {
  styleOverrides: {
    root: ({ theme }: { theme: Theme }) => ({
      fontWeight: 'bold',
      color: '#fff',
      backgroundColor: 'green',
      '&.Mui-focused:after': {
        borderBottomColor: theme.palette.success.main,
      },
      '& input.Mui-disabled': {
        color: blueGrey[700],
        WebkitTextFillColor: blueGrey[700],
      },
      '&.Mui-disabled .MuiPickersSectionList-sectionContent': {
        color: blueGrey[700],
      },
    }),
  },
};
