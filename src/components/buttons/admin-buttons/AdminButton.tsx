import CustomButton from '../custom-button/CustomButton';

interface Props {
  title: string;
  onClick?: () => void;
}

export default function AdminButton({ title, onClick }: Props) {
  return (
    <CustomButton variant="text" color="primary" onClick={onClick}>
      {title.toUpperCase()}
    </CustomButton>
  );
}
