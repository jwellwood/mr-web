import { Menu, MenuItem, MenuList, type MenuListProps } from '@mui/material';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../../containers';
import { CustomTypography } from '../../typography';
import type { FilterData } from '../types';

const SectionMenuList = forwardRef<HTMLUListElement, MenuListProps>(
  function SectionMenuList(props, ref) {
    return (
      <SectionContainer>
        <MenuList {...props} ref={ref} />
      </SectionContainer>
    );
  }
);

interface Props {
  filter: Extract<FilterData, { type: 'select' }>;
  anchorEl: HTMLElement | null;
  setAnchorEl: (el: HTMLElement | null) => void;
  menuId: string;
  open: boolean;
}

export default function FilterMenu({ filter, anchorEl, setAnchorEl, menuId, open }: Props) {
  const { t } = useTranslation('components');
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={() => setAnchorEl(null)}
      anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
      transformOrigin={{ horizontal: 'left', vertical: 'top' }}
      slots={{ list: SectionMenuList }}
      slotProps={{
        list: {
          id: menuId,
          'aria-label': filter.name,
          sx: {
            '& .MuiMenuItem-root': { color: 'label.main' },
            '& .MuiMenuItem-root.Mui-selected': { color: 'primary.main' },
          },
        },
        paper: {
          sx: {
            maxHeight: 'min(320px, calc(100dvh - 32px))',
            maxWidth: 'calc(100vw - 32px)',
          },
        },
      }}
    >
      {filter.options.length === 0 && (
        <MenuItem disabled>
          <CustomTypography color="label" size="sm" bold>
            {t('FORMS.SELECT.NO_OPTIONS')}
          </CustomTypography>
        </MenuItem>
      )}
      {filter.options.map(option => (
        <MenuItem
          key={option.value}
          role="menuitemradio"
          aria-checked={String(option.value) === filter.value}
          selected={String(option.value) === filter.value}
          disabled={option.disabled}
          sx={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}
          onClick={() => {
            filter.onChange(String(option.value));
            setAnchorEl(null);
          }}
        >
          <CustomTypography
            color={String(option.value) === filter.value ? 'primary' : 'label'}
            size="sm"
            bold
          >
            {option.label}
          </CustomTypography>
        </MenuItem>
      ))}
    </Menu>
  );
}
