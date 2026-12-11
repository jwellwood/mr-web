import AppBar from '@mui/material/AppBar';
import { SyntheticEvent, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TTabType } from '../../../constants';
import { theme } from '../../../theme';
import { ITab } from '../types';
import StyledTab from './StyledTab';
import StyledTabs from './StyledTabs';
import TabPanel from './TabPanel';

interface TabProps {
  type: TTabType;
  tabs: ITab[];
  level: 'primary' | 'secondary' | 'buttons';
  selectionById?: boolean;
}

export default function CustomTabs({ type, tabs, level, selectionById = false }: TabProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const isPrimary = level === 'primary';
  const isButtons = level === 'buttons';
  const visibleTabs = tabs.filter(tab => !tab.hidden);
  const rawSelection = searchParams.get(type);
  const idIndex = selectionById ? visibleTabs.findIndex(tab => tab.id === rawSelection) : -1;
  const rawIndex = idIndex >= 0 ? idIndex : Number(rawSelection ?? 0);
  // the tracked index refers to a position in visibleTabs, so hidden tabs can't desync selection
  const currentIndex =
    Number.isInteger(rawIndex) && rawIndex >= 0 && rawIndex < visibleTabs.length ? rawIndex : 0;
  const selectedId = visibleTabs[currentIndex]?.id;

  useEffect(() => {
    if (selectionById && selectedId && rawSelection !== selectedId && idIndex < 0) {
      setSearchParams(
        prev => {
          prev.set(type, selectedId);
          return prev;
        },
        { replace: true }
      );
    }
  }, [selectionById, selectedId, rawSelection, idIndex, setSearchParams, type]);

  const handleChange = (_: SyntheticEvent<Element, Event>, newValue: number) => {
    setSearchParams(
      prev => {
        prev.set(type, (selectionById && visibleTabs[newValue]?.id) || String(newValue));
        return prev;
      },
      { replace: true }
    );
  };

  return (
    <>
      <>
        <AppBar
          position="sticky"
          elevation={isButtons ? 0 : 10}
          sx={{
            marginBottom: '4px',
            background: isButtons
              ? theme.palette.dark.main
              : isPrimary
                ? theme.palette.dark.main
                : theme.palette.secondary.dark,
            boxShadow: isButtons ? 'none' : undefined,
          }}
        >
          <StyledTabs value={currentIndex} onChange={handleChange} level={level}>
            {visibleTabs.map((tab: ITab, i: number) => (
              <StyledTab
                key={tab.id ?? i}
                label={tab.label}
                icon={tab.icon}
                level={level}
                disableRipple
              />
            ))}
          </StyledTabs>
        </AppBar>
      </>

      {visibleTabs.map((tab: ITab, i: number) => (
        <TabPanel key={tab.id ?? i} value={currentIndex} index={i}>
          {tab.component}
        </TabPanel>
      ))}
    </>
  );
}
