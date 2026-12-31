import { useTranslation } from 'react-i18next';
import CustomStack from '../../../components/grids/custom-stack/CustomStack';
import { AppTitleText, CustomTypography } from '../../../components/typography';

export default function AppTitle() {
  const { t } = useTranslation('home');
  return (
    <div style={{ textAlign: 'center', marginTop: '200px', marginBottom: '20px' }}>
      <CustomStack>
        <AppTitleText>footy</AppTitleText>
        <AppTitleText color="primary">stats</AppTitleText>

        <CustomTypography color="data" size="md">
          {t('PAGE.SUBTITLE')}
        </CustomTypography>
      </CustomStack>
    </div>
  );
}
