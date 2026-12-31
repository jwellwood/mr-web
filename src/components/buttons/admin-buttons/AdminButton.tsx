import CustomButton from '../custom-button/CustomButton';

interface Props {
  title: string;
  onClick?: () => void;
}

export default function AdminButton({ title, onClick }: Props) {
  return (
    <CustomButton variant="contained" onClick={onClick} textColor="info" size="xs" bold>
      {title.toUpperCase()}
    </CustomButton>
  );
}
