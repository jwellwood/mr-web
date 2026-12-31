import { IconButton, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { SectionContainer } from '../..';
import { AppIcon } from '../../icons';
import FilterChip from '../filter-chip/FilterChip';
import { FilterData } from '../types';

interface Props {
  filterData: FilterData[];
  applied?: boolean;
  onReset?: () => void;
}

export default function FilterBox({ filterData, applied, onReset }: Props) {
  const { t } = useTranslation('filters');

  return (
    <SectionContainer>
      <Stack
        direction="row"
        gap={1}
        useFlexGap
        sx={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <AppIcon size="24px" icon="filter" color={!applied ? 'label' : 'primary'} />
        {filterData.map(item => (
          <FilterChip key={item.name} {...item} />
        ))}
        {onReset && (
          <IconButton aria-label={t('BUTTONS.RESET')} onClick={onReset} size="small">
            <AppIcon icon="reset" color="label" size="20px" />
          </IconButton>
        )}
      </Stack>
    </SectionContainer>
  );
}
