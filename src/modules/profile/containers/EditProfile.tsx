import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { showAlert } from '../../../store';
import EditProfileForm from '../forms/edit-profile/EditProfileForm';
import { backendToFrontend, frontendToBackend } from '../forms/edit-profile/mappers';
import { EditProfileFormData } from '../forms/edit-profile/schema';
import { EDIT_PROFILE, FETCH_USER } from '../graphql';
import DeleteAccount from './DeleteAccount';

export default function EditProfile() {
  const { t } = useTranslation('profile');

  return (
    <FormModal title={t('PAGES.EDIT_PROFILE')}>
      {close => <EditProfileContent close={close} />}
    </FormModal>
  );
}

function EditProfileContent({ close }: { close: () => void }) {
  const { t } = useTranslation('profile');
  const dispatch = useDispatch();
  const { loading, data, error } = useQuery(FETCH_USER);

  const defaultValues: EditProfileFormData | null = useMemo(
    () => (data?.user ? backendToFrontend(data.user) : null),
    [data]
  );
  const [editUser, { loading: editLoading, error: editError }] = useMutation(EDIT_PROFILE, {
    refetchQueries: [{ query: FETCH_USER }],
  });

  const onSubmit = async (formData: EditProfileFormData) => {
    try {
      await editUser({ variables: frontendToBackend(formData) });
      dispatch(showAlert({ text: t('ALERTS.PROFILE_UPDATED.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.PROFILE_UPDATED.ERROR'), type: 'error' }));
    }
  };

  if (error && !defaultValues) return <DataError error={error} />;
  if (!defaultValues) return <Spinner />;

  return (
    <>
      <EditProfileForm
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        loading={loading || editLoading}
        error={error || editError}
      />
      <DeleteAccount />
    </>
  );
}
