import CustomButton from '../custom-button/CustomButton';

interface Props {
  title: string;
  onClick?: () => void;
}

export default function AdminButton({ title, onClick }: Props) {
  return (
    <CustomButton variant="text" color="info" onClick={onClick}>
      {title.toUpperCase()}
    </CustomButton>
  );
}
