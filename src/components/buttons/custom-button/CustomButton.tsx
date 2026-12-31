import Button from '@mui/material/Button';
import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { theme } from '../../../theme';
import { CustomTypography } from '../../typography';
import { TColor, TVariant } from '../types';
interface Props {
  children?: string | ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: TVariant;
  color?: TColor;
  textColor?: TColor | 'inherit' | 'data' | 'label';
  link?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  'aria-label'?: string;
  bold?: boolean;
}

export default function CustomButton({
  children,
  onClick,
  type = 'button',
  color = 'secondary',
  variant = 'contained',
  link,
  fullWidth,
  disabled,
  size = 'sm',
  'aria-label': ariaLabel,
  textColor,
  bold = true,
}: Props) {
  const componentProps: Record<string, string | React.ElementType> = {
    component: link ? (Link as React.ElementType) : ('button' as React.ElementType),
  };
  if (link) componentProps.to = link;
  return (
    <Button
      variant={variant}
      type={type}
      onClick={onClick}
      color={color}
      fullWidth={fullWidth}
      disabled={disabled}
      aria-label={ariaLabel}
      sx={{
        '&.Mui-disabled': {
          backgroundColor: theme.palette.secondary.light, // your custom color
          color: theme.palette.text.disabled, // your custom text color
          opacity: 1, // override default opacity if needed
        },
      }}
      {...componentProps}
    >
      <CustomTypography bold={bold} color={textColor} size={size}>
        {children}
      </CustomTypography>
      {/* {children} */}
    </Button>
  );
}
