import { SectionContainer } from '../../containers';
import { CustomStack } from '../../grids';

interface Props {
  children: React.ReactNode | React.ReactNode[];
}

export default function AdminButtonWrapper({ children }: Props) {
  return (
    <SectionContainer>
      <CustomStack direction="row" divider>
        {children}
      </CustomStack>
    </SectionContainer>
  );
}
