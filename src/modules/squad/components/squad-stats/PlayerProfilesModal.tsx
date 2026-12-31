import { useLazyQuery } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { CustomButton } from '../../../../components';
import { PresentationModal } from '../../../../components/modals';
import { useCustomParams } from '../../../../hooks';
import { FETCH_PLAYER_PROFILES } from '../../graphql';
import ByProfileGroup from './ByProfileGroup';

export default function PlayerProfilesModal() {
  const { t } = useTranslation('squad');
  const { teamId } = useCustomParams();

  const [fetchProfiles, { data, loading }] = useLazyQuery(FETCH_PLAYER_PROFILES, {
    fetchPolicy: 'cache-first',
  });

  const players = data?.players ?? [];

  return (
    <PresentationModal
      title={t('HEADERS.PLAYER_PROFILES', { count: players.length })}
      buttonElement={
        <span onClick={() => fetchProfiles({ variables: { teamId: teamId! } })}>
          <CustomButton textColor="primary">{t('BUTTONS.PROFILES')}</CustomButton>
        </span>
      }
    >
      <ByProfileGroup players={players} title={t('BUTTONS.PROFILES')} loading={loading} />
    </PresentationModal>
  );
}
