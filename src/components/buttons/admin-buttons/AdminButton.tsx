import { CustomTypography } from '../../typography';
import CustomButton from '../custom-button/CustomButton';

interface Props {
  title: string;
  onClick?: () => void;
}

export default function AdminButton({ title, onClick }: Props) {
  return (
    <CustomButton variant="contained" color="secondary" onClick={onClick}>
      <CustomTypography bold color="primary" size="xs">
        {title.toUpperCase()}
      </CustomTypography>
    </CustomButton>
  );
}
