import { useMutation } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { FormModal } from '../../../components/modals';
import { useNationality, useUpdateAuth } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import OrgForm from '../forms/org-form/OrgForm';
import { initialOrgDetailsState, type OrganizationFormData } from '../forms/org-form/schema';
import { ADD_ORG } from '../graphql';
import { mapFormToOrg } from '../helpers/mapOrgForm';

export default function AddOrg() {
  const { t } = useTranslation('organization');

  return <FormModal title={t('PAGES.ADD')}>{close => <AddOrgContent close={close} />}</FormModal>;
}

function AddOrgContent({ close }: { close: () => void }) {
  const { t } = useTranslation('organization');
  const dispatch: AppDispatch = useDispatch();
  const { updateAuth } = useUpdateAuth();
  const { nationalityOptions } = useNationality();
  const [submitting, setSubmitting] = useState(false);

  const [addOrg, { loading, error }] = useMutation(ADD_ORG);

  const onSubmit = async (data: OrganizationFormData) => {
    setSubmitting(true);
    try {
      const res = await addOrg({ variables: mapFormToOrg(data) });
      const token = res.data?.org?.token;
      const orgId = res.data?.org?.org?._id;
      if (!token || !orgId) {
        throw new Error('Organization creation returned an incomplete response');
      }

      await updateAuth(token);
      dispatch(showAlert({ text: t('ALERTS.ADD.SUCCESS'), type: 'success' }));
      close();
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ text: t('ALERTS.ADD.ERROR'), type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <OrgForm
      onSubmit={onSubmit}
      loading={loading || submitting}
      error={error}
      defaultValues={initialOrgDetailsState}
      countryOptions={nationalityOptions}
    />
  );
}
