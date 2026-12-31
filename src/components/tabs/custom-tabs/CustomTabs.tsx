import AppBar from '@mui/material/AppBar';
import { SyntheticEvent, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TTabType } from '../../../constants';
import { theme } from '../../../theme';
import { ITab, TabAppearance } from '../types';
import StyledTab from './StyledTab';
import StyledTabs from './StyledTabs';
import TabPanel from './TabPanel';

interface TabProps {
  type: TTabType;
  tabs: ITab[];
  level: 'primary' | 'secondary' | 'buttons';
  selectionById?: boolean;
  appearance?: TabAppearance;
  label?: string;
}

export default function CustomTabs({
  type,
  tabs,
  level,
  selectionById = false,
  appearance,
  label,
}: TabProps) {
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
          position={appearance ? 'static' : 'sticky'}
          elevation={isButtons || appearance ? 0 : 10}
          sx={{
            marginBottom: '4px',
            background: appearance
              ? theme.palette.dark.main
              : isButtons
                ? theme.palette.dark.main
                : isPrimary
                  ? theme.palette.dark.main
                  : theme.palette.secondary.dark,
            boxShadow: isButtons || appearance ? 'none' : undefined,
            borderBottom:
              appearance === 'competition-section'
                ? `1px solid ${theme.palette.secondary.main}`
                : undefined,
          }}
        >
          <StyledTabs
            value={currentIndex}
            onChange={handleChange}
            level={level}
            appearance={appearance}
            aria-label={label}
          >
            {visibleTabs.map((tab: ITab, i: number) => (
              <StyledTab
                key={tab.id ?? i}
                label={tab.label}
                icon={tab.icon}
                level={level}
                appearance={appearance}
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
