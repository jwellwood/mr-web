import Button from '@mui/material/Button';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TColor, TVariant } from '../types';

interface Props {
  children?: string | ReactNode;
  onClick?: () => void;
  variant?: TVariant;
  color?: TColor;
  link?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
}

export default function CustomButton({
  children,
  onClick,
  color = 'primary',
  variant = 'outlined',
  link,
  fullWidth,
  disabled,
  'aria-label': ariaLabel,
}: Props) {
  const componentProps: Record<string, string | React.ElementType> = {
    component: link ? (Link as React.ElementType) : ('button' as React.ElementType),
  };
  if (link) componentProps.to = link;
  return (
    <Button
      variant={variant}
      onClick={onClick}
      color={color}
      fullWidth={fullWidth}
      disabled={disabled}
      aria-label={ariaLabel}
      {...componentProps}
    >
      {children}
    </Button>
  );
}
