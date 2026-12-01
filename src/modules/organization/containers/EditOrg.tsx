import { useMutation, useQuery } from '@apollo/client/react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { FormModal } from '../../../components/modals';
import { useCustomParams, useNationality } from '../../../hooks';
import { AppDispatch, showAlert } from '../../../store';
import OrgForm from '../forms/org-form/OrgForm';
import type { OrganizationFormData } from '../forms/org-form/schema';
import { EDIT_ORG, FETCH_ORG } from '../graphql';
import { mapFormToOrg, mapOrgToForm } from '../helpers/mapOrgForm';
import DeleteOrg from './DeleteOrg';

export default function EditOrg() {
  const { t } = useTranslation('organization');

  return <FormModal title={t('PAGES.EDIT')}>{close => <EditOrgContent close={close} />}</FormModal>;
}

function EditOrgContent({ close }: { close: () => void }) {
  const { t } = useTranslation('organization');
  const { orgId } = useCustomParams();
  const dispatch: AppDispatch = useDispatch();
  const { nationalityOptions } = useNationality();

  const { loading, error, data } = useQuery(FETCH_ORG, {
    variables: { orgId: orgId! },
  });
  const [updateOrganization, { loading: updateLoading, error: updateError }] = useMutation(
    EDIT_ORG,
    {
      refetchQueries: [{ query: FETCH_ORG, variables: { orgId: orgId! } }],
      awaitRefetchQueries: true,
    }
  );

  const defaultValues: OrganizationFormData | null = useMemo(
    () => (data?.org ? mapOrgToForm(data.org) : null),
    [data]
  );

  const onSubmit = async (formData: OrganizationFormData) => {
    try {
      await updateOrganization({
        variables: { orgId: orgId!, ...mapFormToOrg(formData) },
      });
      dispatch(showAlert({ text: t('ALERTS.EDIT.SUCCESS'), type: 'success' }));
      close();
    } catch (err) {
      console.error(err);
      dispatch(showAlert({ text: t('ALERTS.EDIT.ERROR'), type: 'error' }));
    }
  };

  if (error && !defaultValues) return <DataError error={error} />;
  if (!defaultValues) return <Spinner />;

  return (
    <>
      <OrgForm
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        countryOptions={nationalityOptions}
        loading={loading || updateLoading}
        error={error || updateError}
      />
      <DeleteOrg />
    </>
  );
}
