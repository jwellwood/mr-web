import { Chip } from '@mui/material';
import { useId, useState } from 'react';
import { AppIcon } from '../../icons';
import { CustomTypography } from '../../typography';
import FilterMenu from '../filter-menu/FilterMenu';
import { FilterData } from '../types';

export default function FilterChip(filter: FilterData) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const open = Boolean(anchorEl);

  return (
    <>
      <Chip
        variant="filled"
        label={
          <CustomTypography color={filter.applied ? 'primary' : 'label'} bold size="xs">
            {filter.label}
            {filter.type === 'select' && (
              <span style={{ marginLeft: 6 }}>
                <AppIcon
                  icon="arrow_down"
                  color={filter.applied ? 'primary' : 'label'}
                  size="10px"
                />
              </span>
            )}
          </CustomTypography>
        }
        aria-label={`${filter.name}: ${filter.label}`}
        aria-haspopup={filter.type === 'select' ? 'menu' : undefined}
        aria-expanded={filter.type === 'select' ? open : undefined}
        aria-controls={filter.type === 'select' && open ? menuId : undefined}
        aria-pressed={filter.type === 'toggle' ? filter.checked : undefined}
        sx={{
          maxWidth: '100%',
          backgroundColor: 'secondary.main',
          '&:hover, &:focus, &:active': { backgroundColor: 'secondary.main' },
        }}
        onClick={
          filter.type === 'select' ? event => setAnchorEl(event.currentTarget) : filter.onToggle
        }
      />
      {filter.type === 'select' && (
        <FilterMenu
          filter={filter}
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          menuId={menuId}
          open={open}
        />
      )}
    </>
  );
}
