import { Box } from '@mui/material';
import { CustomStack } from '../../grids';

interface Props {
  children: React.ReactNode | React.ReactNode[];
}

export default function AdminButtonWrapper({ children }: Props) {
  return (
    <Box mt={1}>
      <CustomStack direction="row">{children}</CustomStack>
    </Box>
  );
}
