import { useTranslation } from 'react-i18next';
import { CustomButton, PageContainer } from '../../components';
import AdminButtonWrapper from '../../components/buttons/admin-buttons/AdminButtonWrapper';
import CustomStack from '../../components/grids/custom-stack/CustomStack';
import AppTitle from './components/AppTitle';
import OrgSearch from './containers/OrgSearch';
import TeamSearch from './containers/TeamSearch';

export default function HomeContainer() {
  const { t } = useTranslation('home');
  const buttonElement = (type: 'team' | 'org') => (
    <CustomButton textColor={type === 'team' ? 'data' : 'primary'}>
      {type === 'team' ? t('BUTTONS.SEARCH_TEAM') : t('BUTTONS.SEARCH_ORG')}
    </CustomButton>
  );

  return (
    <PageContainer title={''} backButton={false}>
      <CustomStack>
        <AppTitle />
        <AdminButtonWrapper>
          <TeamSearch buttonElement={buttonElement('team')} />
          <OrgSearch buttonElement={buttonElement('org')} />
        </AdminButtonWrapper>
      </CustomStack>
    </PageContainer>
  );
}
