import { styled } from '@mui/material/styles';
import Tabs from '@mui/material/Tabs';
import React from 'react';
import { TabAppearance } from '../types';

interface StyledTabsProps {
  children?: React.ReactNode;
  value: number;
  onChange: (event: React.SyntheticEvent, newValue: number) => void;
  level: 'primary' | 'secondary' | 'buttons';
  appearance?: TabAppearance;
  'aria-label'?: string;
}

const StyledTabs = styled(({ level, appearance, ...props }: StyledTabsProps) => (
  <Tabs
    variant="scrollable"
    scrollButtons="auto"
    allowScrollButtonsMobile
    {...props}
    TabIndicatorProps={
      level === 'buttons' || appearance === 'competition'
        ? undefined
        : {
            children: <span className="MuiTabs-indicatorSpan" />,
          }
    }
  />
))<StyledTabsProps>(({ theme, level, appearance }) => ({
  minWidth: 0,
  '& .MuiTabs-scrollButtons': {
    backgroundColor: 'transparent',
    color: theme.palette.common.white,
  },
  '& .MuiTabs-indicator': {
    display: level === 'buttons' ? 'none' : 'flex',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  '& .MuiTabs-indicatorSpan': {
    maxWidth: appearance === 'competition-section' ? 'none' : 40,
    width: '100%',
    backgroundColor:
      appearance === 'competition-section'
        ? theme.palette.primary.main
        : theme.palette.primary.dark,
  },
  '& .MuiTabs-flexContainer': {
    minHeight: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: level === 'buttons' || appearance ? 'flex-start' : 'center',
    gap: level === 'buttons' ? theme.spacing(1) : 0,
    padding: appearance === 'competition' ? theme.spacing(0.75, 1) : undefined,
  },
}));

export default StyledTabs;
