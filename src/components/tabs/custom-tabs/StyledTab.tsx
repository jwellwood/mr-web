import { styled, Tab } from '@mui/material';
import { sizeMap } from '../../typography/tokens';
import { TabAppearance } from '../types';

interface StyledTabProps extends React.ComponentProps<typeof Tab> {
  level: 'primary' | 'secondary' | 'buttons';
  appearance?: TabAppearance;
}

const StyledTab = styled(Tab, {
  shouldForwardProp: prop => prop !== 'level' && prop !== 'appearance',
})<StyledTabProps>(({ theme, level, appearance }) => ({
  textTransform: 'none',
  fontWeight: 'bold',
  fontSize: '12px',
  marginRight: level === 'buttons' ? 0 : theme.spacing(1),
  color: level === 'buttons' ? theme.palette.label.main : 'rgba(255, 255, 255, 0.7)',
  minHeight: level === 'buttons' ? 36 : 'auto',
  borderRadius: level === 'buttons' ? theme.spacing(4) : 0,
  borderBottom: level === 'buttons' ? `1px solid ${theme.palette.secondary.main}` : 'none',
  backgroundColor: 'transparent',
  '&.Mui-selected': {
    color: level === 'buttons' ? theme.palette.primary.main : '#fff',
    fontSize: level === 'buttons' ? '12px' : '14px',
    backgroundColor: level === 'buttons' ? theme.palette.secondary.main : 'transparent',
    borderBottom: level === 'buttons' ? `1px solid ${theme.palette.primary.dark}` : 'none',
  },
  '&.MuiTab-fullWidth': {
    padding: '0px',
    marginRight: '0px',
  },
  '&.MuiTab-root': {
    padding: level === 'buttons' ? theme.spacing(0.75, 1.5) : '0px',
    marginRight: '0px',
  },
  ...(appearance === 'competition' && {
    border: 'none',
    borderRadius: '50px',
    backgroundColor: theme.palette.secondary.dark,
    color: theme.palette.label.main,
    fontSize: sizeMap.xs,
    minWidth: 'fit-content',
    '&.MuiTab-root': {
      padding: theme.spacing(0.75, 2),
    },
    '&:hover': {
      backgroundColor: theme.palette.secondary.main,
    },
    '&.Mui-selected': {
      color: theme.palette.primary.main,
      backgroundColor: theme.palette.secondary.dark,
      borderBottom: 'none',
      fontSize: sizeMap.xs,
      '&:hover': {
        backgroundColor: theme.palette.secondary.main,
      },
    },
  }),
  ...(appearance === 'competition-section' && {
    minWidth: 'fit-content',
    minHeight: 44,
    color: theme.palette.label.main,
    fontSize: '13px',
    '&.MuiTab-root': {
      padding: theme.spacing(0, 1.5),
    },
    '&.Mui-selected': {
      color: theme.palette.common.white,
      fontSize: '13px',
    },
  }),
  ...(appearance && {
    '&.Mui-focusVisible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: '-2px',
    },
  }),
}));

export default StyledTab;
