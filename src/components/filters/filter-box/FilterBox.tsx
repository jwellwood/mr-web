import { Stack } from '@mui/material';
import { AppIcon } from '../../icons';
import FilterChip from '../filter-chip/FilterChip';

interface Props {
  filterData: { label: string; applied: boolean }[];
  applied: boolean;
}

export default function FilterBox({ filterData, applied }: Props) {
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        justifyContent: 'flex-start',
        alignItems: 'center',
      }}
    >
      <AppIcon
        size="30px"
        icon={!applied ? 'filter' : 'filter'}
        color={!applied ? 'data' : 'primary'}
      />
      <Stack direction="row" spacing={1}>
        {filterData.map(item => (
          <FilterChip key={item.label} label={item.label} applied={item.applied} />
        ))}
      </Stack>
    </Stack>
  );
}
