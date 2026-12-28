import { ReactElement } from 'react';
import { AppTitleText, CustomTypography } from '../../../components';

interface Props {
  children: ReactElement;
  helpText?: string;
}

export default function AuthLayout({ children, helpText }: Props) {
  return (
    <div style={{ margin: '100px auto', textAlign: 'center', maxWidth: 300 }}>
      <AppTitleText>Footy Stats</AppTitleText>
      {helpText ? <CustomTypography color="data">{helpText}</CustomTypography> : null}
      <>{children}</>
    </div>
  );
}
