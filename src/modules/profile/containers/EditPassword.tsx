import { useMutation } from '@apollo/client/react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { showAlert } from '../../../store';
import EditPasswordForm from '../forms/edit-password/EditPasswordForm';
import {
  changePasswordFormState,
  type ChangePasswordFormData,
} from '../forms/edit-password/schema';
import { EDIT_PASSWORD, FETCH_USER } from '../graphql';

export default function ChangePasswordContainer() {
  const { t } = useTranslation('profile');

  return (
    <FormModal title={t('PAGES.CHANGE_PASSWORD')}>
      {close => <EditPasswordContent close={close} />}
    </FormModal>
  );
}

function EditPasswordContent({ close }: { close: () => void }) {
  const { t, i18n } = useTranslation('profile');
  const dispatch = useDispatch();

  const [editPassword, { loading }] = useMutation(EDIT_PASSWORD, {
    refetchQueries: [{ query: FETCH_USER }],
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      await editPassword({
        variables: { password: data.password, newPassword: data.newPassword },
      });
      dispatch(showAlert({ text: t('ALERTS.PASSWORD_CHANGED.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.PASSWORD_CHANGED.ERROR'), type: 'error' }));
    }
  };

  return (
    <EditPasswordForm
      key={i18n.language}
      onSubmit={onSubmit}
      loading={loading}
      defaultValues={changePasswordFormState}
    />
  );
}
